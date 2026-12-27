"""
SQLAlchemy ORM model for the `reports` table.
"""

import uuid
import enum
from datetime import datetime, timezone

from sqlalchemy import String, Text, Float, Enum, DateTime, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.db import Base


# ── Enums ────────────────────────────────────────────────────────────────────


class IssueType(str, enum.Enum):
    pothole = "pothole"
    garbage = "garbage"
    broken_streetlight = "broken_streetlight"
    water_leakage = "water_leakage"
    drainage = "drainage"
    road_damage = "road_damage"
    waterlogging = "waterlogging"


class Severity(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class Status(str, enum.Enum):
    reported = "reported"
    under_review = "under_review"
    in_progress = "in_progress"
    resolved = "resolved"


# ── Model ────────────────────────────────────────────────────────────────────


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    
    reporter_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    
    image_url: Mapped[str] = mapped_column(String(512), nullable=True)

    issue_type: Mapped[IssueType] = mapped_column(
        Enum(IssueType, name="issue_type_enum", create_constraint=True),
        nullable=False,
    )
    description: Mapped[str] = mapped_column(Text, nullable=True)
    city: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    locality: Mapped[str] = mapped_column(String(255), nullable=True)

    latitude: Mapped[float] = mapped_column(Float, nullable=False, index=True)
    longitude: Mapped[float] = mapped_column(Float, nullable=False, index=True)

    severity: Mapped[Severity] = mapped_column(
        Enum(Severity, name="severity_enum", create_constraint=True),
        default=Severity.medium,
        nullable=False,
    )
    status: Mapped[Status] = mapped_column(
        Enum(Status, name="status_enum", create_constraint=True),
        default=Status.reported,
        nullable=False,
        index=True,
    )
    
    ai_classification: Mapped[str] = mapped_column(String(128), nullable=True)
    ai_confidence: Mapped[float] = mapped_column(Float, nullable=True)
    ai_suggested_severity: Mapped[str] = mapped_column(String(50), nullable=True)
    
    upvote_count: Mapped[int] = mapped_column(default=0, nullable=False)
    comment_count: Mapped[int] = mapped_column(default=0, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    reporter = relationship("User", back_populates="reports")
    comments = relationship("Comment", back_populates="report", cascade="all, delete-orphan")
    votes = relationship("Vote", back_populates="report", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Report id={self.id} type={self.issue_type} city={self.city}>"
