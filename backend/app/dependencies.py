"""
FastAPI dependencies for authentication and database.
"""

from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.db import get_db
from app.security import decode_token
from app.models.user import User
from app.services.user_service import UserService
from app.exceptions import Unauthorized, InvalidToken

security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Dependency to get current authenticated user."""
    if not credentials:
        raise Unauthorized()

    token = credentials.credentials
    token_data = decode_token(token)

    if token_data is None or token_data.type != "access":
        raise InvalidToken()

    user_service = UserService(db)
    user = await user_service.get_user_by_id(token_data.sub)

    if not user:
        raise Unauthorized()

    return user


async def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User | None:
    """Dependency to optionally get current user (doesn't fail if not authenticated)."""
    if not credentials:
        return None

    token = credentials.credentials
    token_data = decode_token(token)

    if token_data is None or token_data.type != "access":
        return None

    user_service = UserService(db)
    user = await user_service.get_user_by_id(token_data.sub)

    return user
