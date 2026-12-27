"""
Authentication routes for user registration, login, and token management.
"""

from fastapi import APIRouter, Depends, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.db import get_db
from app.dependencies import get_current_user, security
from app.exceptions import InvalidToken, Unauthorized, UserNotFound
from app.models.user import User
from app.schemas.report_schema import (
    ChangePasswordRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserProfile,
    UserResponse,
    UserUpdate,
)
from app.services.user_service import UserService
from app.security import create_token, decode_token


router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(
    payload: UserCreate,
    db: AsyncSession = Depends(get_db),
):
    """Register a new user."""
    user_service = UserService(db)
    user = await user_service.create_user(
        email=payload.email,
        username=payload.username,
        full_name=payload.full_name,
        password=payload.password,
    )

    access_token = create_token(user.id, token_type="access")
    refresh_token = create_token(user.id, token_type="refresh")

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
    )


@router.post("/login", response_model=TokenResponse)
async def login(
    payload: UserLogin,
    db: AsyncSession = Depends(get_db),
):
    """Login user and return tokens."""
    user_service = UserService(db)
    user = await user_service.authenticate_user(payload.email, payload.password)

    access_token = create_token(user.id, token_type="access")
    refresh_token = create_token(user.id, token_type="refresh")

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    payload: RefreshTokenRequest | None = None,
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    """Refresh access token using a valid refresh token (body or Bearer header)."""
    raw_token = None
    if payload and payload.refresh_token:
        raw_token = payload.refresh_token
    elif credentials:
        raw_token = credentials.credentials

    if not raw_token:
        raise Unauthorized()

    token_data = decode_token(raw_token)
    if token_data is None or token_data.type != "refresh":
        raise InvalidToken()

    user_service = UserService(db)
    user = await user_service.get_user_by_id(token_data.sub)
    if not user:
        raise Unauthorized()

    access_token = create_token(user.id, token_type="access")
    new_refresh_token = create_token(user.id, token_type="refresh")

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        token_type="bearer",
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user),
):
    """Get current user profile."""
    return current_user


@router.get("/users/{username}", response_model=UserProfile)
async def get_user_profile(
    username: str,
    db: AsyncSession = Depends(get_db),
):
    """Get public user profile."""
    user_service = UserService(db)
    user = await user_service.get_user_by_username(username)

    if not user:
        raise UserNotFound()

    return user


@router.patch("/me", response_model=UserResponse)
async def update_profile(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update current user profile."""
    user_service = UserService(db)
    user = await user_service.update_user(
        current_user.id,
        full_name=payload.full_name,
        bio=payload.bio,
        avatar_url=payload.avatar_url,
        city=payload.city,
    )
    return user


@router.post("/change-password")
async def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Change user password."""
    user_service = UserService(db)
    await user_service.change_password(
        current_user.id,
        payload.old_password,
        payload.new_password,
    )
    return {"message": "Password changed successfully"}
