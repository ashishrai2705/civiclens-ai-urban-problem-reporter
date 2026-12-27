"""
Vote model for community upvotes on reports.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.db import Base


class Vote(Base):
    __tablename__ = "votes"
    
    __table_args__ = (
        UniqueConstraint("report_id", "user_id", name="unique_vote_per_report_user"),
    )

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    
    report_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("reports.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    
    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    
    report = relationship("Report", back_populates="votes")
    user = relationship("User", back_populates="votes")
    
    def __repr__(self) -> str:
        return f"<Vote id={self.id} report_id={self.report_id} user_id={self.user_id}>"
