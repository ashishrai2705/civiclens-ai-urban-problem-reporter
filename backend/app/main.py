"""
CivicLens — FastAPI application entry point.
Production-grade startup API.
"""

import os
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from dotenv import load_dotenv
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(_BACKEND_DIR / ".env")

from app.database.db import init_db
from app.config import get_settings
from app.routes.auth import router as auth_router
from app.routes.reports import router as reports_router
from app.routes.analytics import router as analytics_router
from app.exceptions import CivicLensException

settings = get_settings()

logger = logging.getLogger("civiclens")
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

UPLOAD_DIR = settings.UPLOAD_DIR
ALLOWED_ORIGINS = settings.allowed_origins_list
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ── Lifespan ─────────────────────────────────────────────────────────────────


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    try:
        await init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Database initialization failed: {e}")
    yield
    logger.info("Shutting down CivicLens API")


# ── App ──────────────────────────────────────────────────────────────────────


app = FastAPI(
    title="CivicLens — AI Urban Problem Reporter API",
    description=(
        "Production-grade civic tech platform API. Report urban infrastructure issues "
        "like potholes, garbage, broken streetlights, water leakage, drainage problems, "
        "road damage, and waterlogging. Real-time maps, analytics, and community engagement."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# ── Middleware ───────────────────────────────────────────────────────────────

app.add_middleware(GZipMiddleware, minimum_size=1000)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=[
        "localhost",
        "127.0.0.1",
        "backend",
        "testserver",
        "*.civiclens.app",
        "civiclens.app",
    ],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Total-Count", "X-Page", "X-Page-Size"],
    max_age=3600,
)

# Static files for uploads
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ── Routers ──────────────────────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(reports_router)
app.include_router(analytics_router)


# ── Exception Handlers ───────────────────────────────────────────────────────


@app.exception_handler(CivicLensException)
async def civiclens_exception_handler(request: Request, exc: CivicLensException):
    """Handle CivicLens custom exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.message},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors."""
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Validation error",
            "errors": exc.errors(),
        },
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"},
    )


# ── Root Routes ──────────────────────────────────────────────────────────────


@app.get("/", tags=["root"])
async def root():
    """Welcome to CivicLens API."""
    return {
        "name": "CivicLens",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", tags=["health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "CivicLens API",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/v1/status", tags=["status"])
async def api_status():
    """API status endpoint."""
    return {
        "api": "operational",
        "version": "1.0.0",
        "endpoints": {
            "auth": "/api/v1/auth",
            "reports": "/api/v1/reports",
            "analytics": "/api/v1/analytics",
        },
    }
