"""
Report management routes.
"""

import os
import uuid
from typing import Optional

import aiofiles
from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database.db import get_db
from app.dependencies import get_current_user
from app.exceptions import FileTooLarge, Forbidden, InvalidFileType, InvalidInput, ReportNotFound
from app.models.notification import NotificationType
from app.models.report import IssueType, Report, Severity, Status
from app.models.user import User
from app.models.vote import Vote
from app.schemas.report_schema import (
    CommentCreate,
    CommentResponse,
    ReportResponse,
    ReportUpdate,
    StatisticsResponse,
)
from app.services.ai_service import AIService
from app.services.notification_service import NotificationService
from app.services.report_service import ReportService
from app.services.user_service import UserService

router = APIRouter(prefix="/api/v1/reports", tags=["reports"])

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".gif"}


@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def create_report(
    issue_type: str = Form(...),
    city: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    description: Optional[str] = Form(None),
    locality: Optional[str] = Form(None),
    severity: Optional[str] = Form("medium"),
    image: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new report."""
    settings = get_settings()

    # Validate enums cleanly
    try:
        validated_issue_type = IssueType(issue_type)
    except ValueError:
        valid = ", ".join(it.value for it in IssueType)
        raise InvalidInput(f"Invalid issue_type '{issue_type}'. Must be one of: {valid}")

    try:
        validated_severity = Severity(severity or "medium")
    except ValueError:
        valid = ", ".join(s.value for s in Severity)
        raise InvalidInput(f"Invalid severity '{severity}'. Must be one of: {valid}")

    if not (-90 <= latitude <= 90) or not (-180 <= longitude <= 180):
        raise InvalidInput("Invalid latitude or longitude coordinates")

    # Save image if provided
    image_url = None
    if image and image.filename:
        ext = os.path.splitext(image.filename)[1].lower() or ".jpg"
        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            raise InvalidFileType()

        content = await image.read()
        if len(content) > settings.MAX_FILE_SIZE:
            raise FileTooLarge()

        upload_dir = settings.UPLOAD_DIR
        os.makedirs(upload_dir, exist_ok=True)
        filename = f"{uuid.uuid4().hex}{ext}"
        path = os.path.join(upload_dir, filename)

        async with aiofiles.open(path, "wb") as f:
            await f.write(content)
        image_url = f"/uploads/{filename}"

    report_service = ReportService(db)
    report = await report_service.create_report(
        reporter_id=current_user.id,
        issue_type=validated_issue_type,
        city=city,
        latitude=latitude,
        longitude=longitude,
        description=description,
        locality=locality,
        severity=validated_severity,
        image_url=image_url,
    )

    # Award reputation points for reporting
    user_service = UserService(db)
    await user_service.add_reputation(current_user.id, 10)

    # AI classification (if image provided)
    if image_url:
        ai_service = AIService()
        ai_result = await ai_service.classify_issue_from_image(image_url)
        updated = await report_service.update_report(
            report.id,
            ai_classification=ai_result["classification"],
            ai_confidence=ai_result["confidence"],
            ai_suggested_severity=ai_result["suggested_severity"],
        )
        if updated:
            report = updated

    return report


@router.get("", response_model=list[ReportResponse])
async def list_reports(
    city: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    issue_type: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """List reports with optional filters."""
    report_service = ReportService(db)
    return await report_service.get_reports(
        city=city,
        status=status_filter,
        issue_type=issue_type,
        severity=severity,
        skip=skip,
        limit=limit,
    )


@router.get("/live", response_model=list[ReportResponse])
async def get_live_reports(
    limit: int = Query(6, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    """Get the latest reports feed."""
    report_service = ReportService(db)
    return await report_service.get_live_reports(limit=limit)


@router.get("/nearby", response_model=list[ReportResponse])
async def get_nearby_reports(
    latitude: float = Query(...),
    longitude: float = Query(...),
    radius_km: float = Query(5, ge=0.1, le=50),
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    """Get reports near coordinates."""
    report_service = ReportService(db)
    return await report_service.get_nearby_reports(
        latitude=latitude,
        longitude=longitude,
        radius_km=radius_km,
        limit=limit,
    )


@router.get("/analytics/stats", response_model=StatisticsResponse)
async def get_statistics(
    db: AsyncSession = Depends(get_db),
):
    """Get global statistics."""
    total_reports = (await db.execute(select(func.count(Report.id)))).scalar()
    resolved = (
        await db.execute(select(func.count(Report.id)).where(Report.status == Status.resolved))
    ).scalar()
    active_users = (
        await db.execute(select(func.count(User.id)).where(User.is_active == True))  # noqa: E712
    ).scalar()
    total_upvotes = (await db.execute(select(func.count(Vote.id)))).scalar()

    return StatisticsResponse(
        active_users=active_users or 0,
        total_reports=total_reports or 0,
        resolved_reports=resolved or 0,
        total_upvotes=total_upvotes or 0,
    )


@router.get("/{report_id}", response_model=ReportResponse)
async def get_report(
    report_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get report by ID."""
    report_service = ReportService(db)
    report = await report_service.get_report_by_id(report_id)
    if not report:
        raise ReportNotFound()
    return report


@router.patch("/{report_id}", response_model=ReportResponse)
async def update_report(
    report_id: str,
    payload: ReportUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update report (admin/authority only)."""
    report_service = ReportService(db)
    report = await report_service.get_report_by_id(report_id)
    if not report:
        raise ReportNotFound()

    if current_user.role not in ("admin", "authority"):
        raise Forbidden("Only admins and authorities can update reports")

    if payload.status is not None:
        try:
            Status(payload.status)
        except ValueError:
            raise InvalidInput(f"Invalid status '{payload.status}'")

    if payload.severity is not None:
        try:
            Severity(payload.severity)
        except ValueError:
            raise InvalidInput(f"Invalid severity '{payload.severity}'")

    updated_report = await report_service.update_report(
        report_id,
        status=payload.status,
        severity=payload.severity,
        description=payload.description,
    )

    if payload.status:
        notif_service = NotificationService(db)
        await notif_service.create_notification(
            user_id=report.reporter_id,
            type=NotificationType.status_update,
            title="Report Status Updated",
            message=f"Your report status changed to: {payload.status}",
            report_id=report_id,
        )

    return updated_report


@router.post("/{report_id}/upvote", response_model=ReportResponse)
async def upvote_report(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Upvote a report."""
    report_service = ReportService(db)
    return await report_service.upvote_report(report_id, current_user.id)


@router.delete("/{report_id}/upvote", response_model=ReportResponse)
async def remove_upvote(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Remove upvote from report."""
    report_service = ReportService(db)
    return await report_service.remove_upvote(report_id, current_user.id)


@router.post("/{report_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def create_comment(
    report_id: str,
    payload: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Add comment to report."""
    report_service = ReportService(db)
    report = await report_service.get_report_by_id(report_id)
    if not report:
        raise ReportNotFound()

    comment = await report_service.add_comment(report_id, current_user.id, payload.content)

    if report.reporter_id != current_user.id:
        notif_service = NotificationService(db)
        await notif_service.create_notification(
            user_id=report.reporter_id,
            type=NotificationType.new_comment,
            title="New Comment",
            message=f"{current_user.username} commented on your report",
            report_id=report_id,
        )

    return comment


@router.get("/{report_id}/comments", response_model=list[CommentResponse])
async def get_comments(
    report_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Get comments for report."""
    report_service = ReportService(db)
    return await report_service.get_comments(report_id, skip=skip, limit=limit)
