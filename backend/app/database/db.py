"""
Async SQLAlchemy database engine, session factory, and base model.
Supports both PostgreSQL (asyncpg) and SQLite (aiosqlite).
"""

import os
from pathlib import Path
from sqlalchemy import event
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from dotenv import load_dotenv

_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(_BACKEND_DIR / ".env")

DATABASE_URL: str = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://postgres:postgres@localhost:5432/civiclens",
)

# Resolve relative SQLite file paths inside backend/
if DATABASE_URL.startswith("sqlite+aiosqlite:///./"):
    rel_path = DATABASE_URL.replace("sqlite+aiosqlite:///./", "", 1)
    DATABASE_URL = f"sqlite+aiosqlite:///{(_BACKEND_DIR / rel_path).as_posix()}"

is_sqlite = DATABASE_URL.startswith("sqlite")

if is_sqlite:
    engine = create_async_engine(
        DATABASE_URL,
        echo=False,
        future=True,
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(engine.sync_engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
else:
    engine = create_async_engine(
        DATABASE_URL,
        echo=False,
        future=True,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20,
        pool_timeout=30,
        connect_args={
            "timeout": 30,
            "statement_cache_size": 0,
        },
    )

async_session = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    """Declarative base for all ORM models."""
    pass


async def get_db():
    """FastAPI dependency that yields an async database session."""
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db():
    """Create all tables (used on startup)."""
    async with engine.begin() as conn:
        from app.models import User, Report, Comment, Vote, Notification, AuditLog  # noqa: F401
        await conn.run_sync(Base.metadata.create_all)
