"""
Analytics and dashboard routes.
"""

from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.db import get_db
from app.models.report import IssueType, Report, Severity, Status
from app.models.user import User
from app.schemas.report_schema import (
    AnalyticsResponse,
    ReportResponse,
    ReportsPerDay,
)

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])


@router.get("/dashboard", response_model=AnalyticsResponse)
async def get_dashboard_analytics(
    city: Optional[str] = Query(None),
    days: int = Query(30, ge=1, le=365),
    db: AsyncSession = Depends(get_db),
):
    """Get comprehensive dashboard analytics."""
    start_date = datetime.now(timezone.utc) - timedelta(days=days)

    query_base = select(Report).where(Report.created_at >= start_date)
    if city:
        query_base = query_base.where(Report.city.ilike(f"%{city}%"))

    reports_result = await db.execute(query_base)
    reports = list(reports_result.scalars().all())

    status_counts = {s.value: 0 for s in Status}
    type_counts = {it.value: 0 for it in IssueType}
    severity_counts = {sev.value: 0 for sev in Severity}
    city_counts: dict[str, int] = {}
    day_counter: Counter[str] = Counter()

    for r in reports:
        s_val = r.status.value if hasattr(r.status, "value") else str(r.status)
        it_val = r.issue_type.value if hasattr(r.issue_type, "value") else str(r.issue_type)
        sev_val = r.severity.value if hasattr(r.severity, "value") else str(r.severity)

        status_counts[s_val] = status_counts.get(s_val, 0) + 1
        type_counts[it_val] = type_counts.get(it_val, 0) + 1
        severity_counts[sev_val] = severity_counts.get(sev_val, 0) + 1
        city_counts[r.city] = city_counts.get(r.city, 0) + 1
        day_counter[r.created_at.strftime("%Y-%m-%d")] += 1

    resolved_count = status_counts.get("resolved", 0)
    total_reports = len(reports)
    active_issues = total_reports - resolved_count

    most_common = None
    if reports:
        most_common = max(type_counts.items(), key=lambda kv: kv[1])[0]

    reports_per_day = [
        ReportsPerDay(date=d, count=c) for d, c in sorted(day_counter.items())
    ]

    return AnalyticsResponse(
        total_reports=total_reports,
        resolved_count=resolved_count,
        in_progress_count=status_counts.get("in_progress", 0),
        under_review_count=status_counts.get("under_review", 0),
        active_issues=active_issues,
        resolved_issues=resolved_count,
        most_common_issue_type=most_common,
        reports_per_day=reports_per_day,
        by_city=city_counts,
        by_issue_type=type_counts,
        by_severity=severity_counts,
        by_status=status_counts,
    )


@router.get("/heatmap")
async def get_heatmap_data(
    city: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Get heatmap coordinates for map visualization."""
    query = select(Report).where(Report.status != Status.resolved)
    if city:
        query = query.where(Report.city.ilike(f"%{city}%"))

    result = await db.execute(query)
    reports = result.scalars().all()

    intensity_map = {"critical": 1.0, "high": 0.7, "medium": 0.4, "low": 0.2}
    heatmap_data = [
        {
            "lat": r.latitude,
            "lng": r.longitude,
            "intensity": intensity_map.get(
                r.severity.value if hasattr(r.severity, "value") else str(r.severity),
                0.4,
            ),
            "report_id": r.id,
            "type": r.issue_type.value if hasattr(r.issue_type, "value") else str(r.issue_type),
        }
        for r in reports
    ]

    return {"data": heatmap_data}


@router.get("/trending")
async def get_trending_reports(
    limit: int = Query(10, ge=1, le=50),
    days: int = Query(7, ge=1, le=30),
    db: AsyncSession = Depends(get_db),
):
    """Get trending reports by upvotes."""
    start_date = datetime.now(timezone.utc) - timedelta(days=days)

    result = await db.execute(
        select(Report)
        .where(Report.created_at >= start_date)
        .order_by(Report.upvote_count.desc())
        .limit(limit)
    )

    reports = result.scalars().all()
    return {"trending": [ReportResponse.model_validate(r).model_dump(mode="json") for r in reports]}


@router.get("/leaderboard/reporters")
async def get_reporter_leaderboard(
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Get leaderboard of top reporters by reputation."""
    result = await db.execute(
        select(User)
        .where(User.is_active == True)  # noqa: E712
        .order_by(User.reputation_points.desc())
        .limit(limit)
    )

    users = result.scalars().all()
    return {
        "leaderboard": [
            {
                "id": u.id,
                "username": u.username,
                "full_name": u.full_name,
                "city": u.city,
                "reputation_points": u.reputation_points,
                "avatar_url": u.avatar_url,
            }
            for u in users
        ]
    }
