"""
Pydantic schemas for request/response validation.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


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


class UserUpdate(BaseModel):
    """User profile update schema."""
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    city: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    """Password change request schema."""
    old_password: str
    new_password: str = Field(..., min_length=8, max_length=255)


class RefreshTokenRequest(BaseModel):
    """Refresh token request schema."""
    refresh_token: Optional[str] = None


class UserBase(BaseModel):
    """Base user schema."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    username: str
    full_name: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    role: str
    reputation_points: int
    city: Optional[str] = None
    created_at: datetime


class UserResponse(UserBase):
    """Full user response schema."""
    pass


class UserProfile(UserBase):
    """User profile with extended info."""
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
    city: str = Field(..., min_length=1, max_length=128)
    locality: Optional[str] = None
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    severity: Optional[str] = "medium"


class ReportUpdate(BaseModel):
    """Report update schema."""
    status: Optional[str] = None
    severity: Optional[str] = None
    description: Optional[str] = None


class ReportResponse(BaseModel):
    """Full report response schema."""
    model_config = ConfigDict(from_attributes=True)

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
    ai_suggested_severity: Optional[str] = None
    created_at: datetime
    updated_at: datetime


# ── Comment Schemas ──────────────────────────────────────────────────────────


class CommentCreate(BaseModel):
    """Comment creation schema."""
    content: str = Field(..., min_length=1, max_length=1000)


class CommentResponse(BaseModel):
    """Comment response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    report_id: str
    author_id: str
    content: str
    created_at: datetime
    updated_at: datetime


# ── Notification Schemas ─────────────────────────────────────────────────────


class NotificationResponse(BaseModel):
    """Notification response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    type: str
    title: str
    message: str
    report_id: Optional[str] = None
    is_read: bool
    created_at: datetime


# ── Analytics Schemas ────────────────────────────────────────────────────────


class ReportsPerDay(BaseModel):
    date: str
    count: int


class AnalyticsResponse(BaseModel):
    """Analytics response schema."""
    total_reports: int
    resolved_count: int
    in_progress_count: int
    under_review_count: int
    active_issues: int = 0
    resolved_issues: int = 0
    most_common_issue_type: Optional[str] = None
    reports_per_day: list[ReportsPerDay] = Field(default_factory=list)
    by_city: dict[str, int]
    by_issue_type: dict[str, int]
    by_severity: dict[str, int]
    by_status: dict[str, int]


class StatisticsResponse(BaseModel):
    """Statistics response schema."""
    active_users: int
    total_reports: int
    resolved_reports: int
    total_upvotes: int
