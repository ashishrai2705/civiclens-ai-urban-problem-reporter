"""
Service layer — all database operations for reports.
"""

import math
from datetime import datetime, timezone
from typing import Optional
from uuid import uuid4

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import ReportNotFound
from app.models.report import Report, IssueType, Severity, Status
from app.models.vote import Vote
from app.models.comment import Comment


class ReportService:
    """Service for report-related operations."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_report(
        self,
        *,
        reporter_id: str,
        issue_type: IssueType | str,
        description: Optional[str],
        city: str,
        locality: Optional[str],
        latitude: float,
        longitude: float,
        severity: Severity | str,
        image_url: Optional[str] = None,
        ai_classification: Optional[str] = None,
        ai_confidence: Optional[float] = None,
        ai_suggested_severity: Optional[str] = None,
    ) -> Report:
        """Create a new report."""
        now = datetime.now(timezone.utc)
        report = Report(
            id=str(uuid4()),
            reporter_id=reporter_id,
            image_url=image_url,
            issue_type=IssueType(issue_type) if isinstance(issue_type, str) else issue_type,
            description=description,
            city=city,
            locality=locality,
            latitude=latitude,
            longitude=longitude,
            severity=Severity(severity) if isinstance(severity, str) else severity,
            status=Status.reported,
            ai_classification=ai_classification,
            ai_confidence=ai_confidence,
            ai_suggested_severity=ai_suggested_severity,
            created_at=now,
            updated_at=now,
        )
        self.db.add(report)
        await self.db.flush()
        await self.db.refresh(report)
        return report

    async def get_reports(
        self,
        *,
        skip: int = 0,
        limit: int = 20,
        city: Optional[str] = None,
        issue_type: Optional[str] = None,
        severity: Optional[str] = None,
        status: Optional[str] = None,
    ) -> list[Report]:
        """Get reports with filtering and offset/limit pagination."""
        query = select(Report)

        if city:
            query = query.where(Report.city.ilike(f"%{city}%"))
        if issue_type:
            query = query.where(Report.issue_type == issue_type)
        if severity:
            query = query.where(Report.severity == severity)
        if status:
            query = query.where(Report.status == status)

        query = query.order_by(Report.created_at.desc()).offset(skip).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_live_reports(self, limit: int = 10) -> list[Report]:
        """Get the most recent reports for the live feed."""
        query = select(Report).order_by(Report.created_at.desc()).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_report_by_id(self, report_id: str) -> Optional[Report]:
        """Get report by ID."""
        result = await self.db.execute(select(Report).where(Report.id == report_id))
        return result.scalar_one_or_none()

    async def update_report(
        self,
        report_id: str,
        **kwargs,
    ) -> Optional[Report]:
        """Update report fields."""
        report = await self.get_report_by_id(report_id)
        if not report:
            return None

        allowed_fields = {
            "description",
            "status",
            "severity",
            "ai_classification",
            "ai_confidence",
            "ai_suggested_severity",
        }
        for key, value in kwargs.items():
            if key in allowed_fields and value is not None:
                if key == "status" and isinstance(value, str):
                    value = Status(value)
                elif key == "severity" and isinstance(value, str):
                    value = Severity(value)
                setattr(report, key, value)

        report.updated_at = datetime.now(timezone.utc)
        await self.db.flush()
        await self.db.refresh(report)
        return report

    async def get_nearby_reports(
        self,
        latitude: float,
        longitude: float,
        radius_km: float = 5.0,
        limit: int = 50,
    ) -> list[Report]:
        """Get reports within an approximate bounding box around coordinates."""
        lat_range = radius_km / 111.0
        cos_lat = max(abs(math.cos(math.radians(latitude))), 0.01)
        lon_range = radius_km / (111.0 * cos_lat)

        query = (
            select(Report)
            .where(
                Report.latitude.between(latitude - lat_range, latitude + lat_range),
                Report.longitude.between(longitude - lon_range, longitude + lon_range),
                Report.status != Status.resolved,
            )
            .order_by(Report.created_at.desc())
            .limit(limit)
        )

        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def upvote_report(self, report_id: str, user_id: str) -> Report:
        """Upvote a report (idempotent per user)."""
        report = await self.get_report_by_id(report_id)
        if not report:
            raise ReportNotFound()

        existing_vote = await self.db.execute(
            select(Vote).where(Vote.report_id == report_id, Vote.user_id == user_id)
        )
        if existing_vote.scalar_one_or_none() is None:
            vote = Vote(report_id=report_id, user_id=user_id)
            self.db.add(vote)
            report.upvote_count += 1
            await self.db.flush()
            await self.db.refresh(report)

        return report

    async def remove_upvote(self, report_id: str, user_id: str) -> Report:
        """Remove upvote from a report (idempotent per user)."""
        report = await self.get_report_by_id(report_id)
        if not report:
            raise ReportNotFound()

        existing_vote = await self.db.execute(
            select(Vote).where(Vote.report_id == report_id, Vote.user_id == user_id)
        )
        vote = existing_vote.scalar_one_or_none()
        if vote:
            await self.db.delete(vote)
            report.upvote_count = max(0, report.upvote_count - 1)
            await self.db.flush()
            await self.db.refresh(report)

        return report

    async def add_comment(
        self,
        report_id: str,
        author_id: str,
        content: str,
    ) -> Comment:
        """Add a comment to a report."""
        report = await self.get_report_by_id(report_id)
        if not report:
            raise ReportNotFound()

        comment = Comment(
            report_id=report_id,
            author_id=author_id,
            content=content,
        )
        self.db.add(comment)
        report.comment_count += 1

        await self.db.flush()
        await self.db.refresh(comment)
        return comment

    async def get_comments(
        self,
        report_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> list[Comment]:
        """Get comments for a report."""
        query = (
            select(Comment)
            .where(Comment.report_id == report_id)
            .order_by(Comment.created_at.asc())
            .offset(skip)
            .limit(limit)
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())
