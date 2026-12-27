"""
Pydantic schemas for request/response validation.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


# ── User Schemas ──────────────────────────────────────────────────────────────


class UserCreate(BaseModel):
    """User registration schema."""
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=255)
    password: str = Field(..., min_length=8, max_length=255)


class UserLogin(BaseModel):
    """User login schema."""
    email: EmailStr
    password: str


class UserBase(BaseModel):
    """Base user schema."""
    id: str
    email: str
    username: str
    full_name: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    role: str
    reputation_points: int
    created_at: datetime


class UserResponse(UserBase):
    """Full user response schema."""
    pass


class UserProfile(UserBase):
    """User profile with extended info."""
    city: Optional[str] = None
    is_verified: bool


class TokenResponse(BaseModel):
    """Token response schema."""
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"


class PasswordReset(BaseModel):
    """Password reset schema."""
    email: EmailStr


class PasswordResetConfirm(BaseModel):
    """Password reset confirmation schema."""
    token: str
    password: str = Field(..., min_length=8, max_length=255)


# ── Report Schemas ────────────────────────────────────────────────────────────


class ReportCreate(BaseModel):
    """Report creation schema."""
    issue_type: str
    description: Optional[str] = None
    city: str
    locality: Optional[str] = None
    latitude: float
    longitude: float
    severity: Optional[str] = "medium"


class ReportUpdate(BaseModel):
    """Report update schema."""
    status: Optional[str] = None
    severity: Optional[str] = None
    description: Optional[str] = None


class ReportResponse(BaseModel):
    """Full report response schema."""
    id: str
    reporter_id: str
    issue_type: str
    description: Optional[str] = None
    city: str
    locality: Optional[str] = None
    latitude: float
    longitude: float
    severity: str
    status: str
    image_url: Optional[str] = None
    upvote_count: int
    comment_count: int
    ai_classification: Optional[str] = None
    ai_confidence: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ── Comment Schemas ──────────────────────────────────────────────────────────


class CommentCreate(BaseModel):
    """Comment creation schema."""
    content: str = Field(..., min_length=1, max_length=1000)


class CommentResponse(BaseModel):
    """Comment response schema."""
    id: str
    report_id: str
    author_id: str
    content: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ── Notification Schemas ─────────────────────────────────────────────────────


class NotificationResponse(BaseModel):
    """Notification response schema."""
    id: str
    user_id: str
    type: str
    title: str
    message: str
    report_id: Optional[str] = None
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Analytics Schemas ────────────────────────────────────────────────────────


class AnalyticsResponse(BaseModel):
    """Analytics response schema."""
    total_reports: int
    resolved_count: int
    in_progress_count: int
    under_review_count: int
    by_city: dict
    by_issue_type: dict
    by_severity: dict
    by_status: dict


class StatisticsResponse(BaseModel):
    """Statistics response schema."""
    active_users: int
    total_reports: int
    resolved_reports: int
    total_upvotes: int
