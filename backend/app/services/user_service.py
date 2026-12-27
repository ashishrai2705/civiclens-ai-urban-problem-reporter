"""
User service for user management and operations.
"""

from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.security import hash_password, verify_password
from app.exceptions import UserNotFound, EmailAlreadyExists, UsernameAlreadyExists, InvalidCredentials


class UserService:
    """Service for user-related operations."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create_user(
        self,
        email: str,
        username: str,
        full_name: str,
        password: str,
    ) -> User:
        """Create a new user."""
        # Check if email exists
        existing_email = await self.db.execute(
            select(User).where(User.email == email)
        )
        if existing_email.scalar_one_or_none() is not None:
            raise EmailAlreadyExists()
        
        # Check if username exists
        existing_username = await self.db.execute(
            select(User).where(User.username == username)
        )
        if existing_username.scalar_one_or_none() is not None:
            raise UsernameAlreadyExists()
        
        # Create user
        user = User(
            email=email,
            username=username,
            full_name=full_name,
            password_hash=hash_password(password),
        )
        self.db.add(user)
        await self.db.flush()
        await self.db.refresh(user)
        return user
    
    async def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get user by ID."""
        result = await self.db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()
    
    async def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        result = await self.db.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()
    
    async def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username."""
        result = await self.db.execute(select(User).where(User.username == username))
        return result.scalar_one_or_none()
    
    async def authenticate_user(self, email: str, password: str) -> User:
        """Authenticate user by email and password."""
        user = await self.get_user_by_email(email)
        if not user or not verify_password(password, user.password_hash):
            raise InvalidCredentials()
        return user
    
    async def update_user(self, user_id: str, **kwargs) -> User:
        """Update user profile."""
        user = await self.get_user_by_id(user_id)
        if not user:
            raise UserNotFound()
        
        # Update allowed fields
        allowed_fields = {'full_name', 'bio', 'avatar_url', 'city'}
        for key, value in kwargs.items():
            if key in allowed_fields and value is not None:
                setattr(user, key, value)
        
        await self.db.flush()
        await self.db.refresh(user)
        return user
    
    async def change_password(self, user_id: str, old_password: str, new_password: str) -> User:
        """Change user password."""
        user = await self.get_user_by_id(user_id)
        if not user:
            raise UserNotFound()
        
        if not verify_password(old_password, user.password_hash):
            raise InvalidCredentials()
        
        user.password_hash = hash_password(new_password)
        await self.db.flush()
        await self.db.refresh(user)
        return user
    
    async def add_reputation(self, user_id: str, points: int) -> User:
        """Add reputation points to user."""
        user = await self.get_user_by_id(user_id)
        if not user:
            raise UserNotFound()
        
        user.reputation_points += points
        await self.db.flush()
        await self.db.refresh(user)
        return user
