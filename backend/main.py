"""
HireHub Unified Backend — Main Application Server
Merges Student Backend and CDC Backend into one role-based system
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import uvicorn

# ============================================
# CONFIGURATION & LOGGING
# ============================================
from core.config import settings

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# ============================================
# DATABASE (synchronous pymongo)
# ============================================
from core.database import client as mongo_client, db

# ============================================
# RATE LIMITING
# ============================================
limiter = Limiter(key_func=get_remote_address)

# ============================================
# LIFESPAN (replaces deprecated on_event)
# ============================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown logic"""
    logger.info("🚀 Starting HireHub Unified Backend...")

    # Verify MongoDB connection
    try:
        mongo_client.admin.command("ping")
        logger.info("✅ MongoDB connected successfully")
    except Exception as e:
        logger.error(f"❌ MongoDB connection failed: {e}")

    # Seed data (non-critical — skip silently if any seed fails)
    try:
        from scripts.seed.seed_drives import seed_drives
        from scripts.seed.seed_profiles import seed_student_profiles
        from scripts.seed.seed_applications import seed_sample_applications
        from scripts.seed.seed_drive_updates import seed_drive_updates
        from scripts.seed.seed_support import seed_support_contacts

        seed_drives()
        seed_student_profiles()
        seed_sample_applications()
        seed_drive_updates()
        seed_support_contacts()
        logger.info("✅ Database seeded successfully")
    except Exception as e:
        logger.warning(f"⚠️ Database seeding skipped: {e}")

    logger.info("✅ Application startup complete")
    yield  # App is running
    # Shutdown
    logger.info("👋 Shutting down HireHub Backend...")
    mongo_client.close()
    logger.info("✅ MongoDB connection closed — shutdown complete")

# ============================================
# CREATE FASTAPI APP
# ============================================
app = FastAPI(
    title="HireHub Unified API",
    description="Unified backend API for Student, CDC, and Staff management",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ============================================
# CORS MIDDLEWARE
# ============================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# GLOBAL EXCEPTION HANDLER
# ============================================
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "message": "Internal server error",
                "code": "INTERNAL_ERROR",
                "statusCode": 500,
            },
        },
    )

# ============================================
# HEALTH CHECK ENDPOINTS
# ============================================
@app.get("/", tags=["Health"])
async def root():
    return {
        "success": True,
        "message": "HireHub Unified API is running",
        "version": "2.0.0",
        "status": "healthy",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    try:
        mongo_client.admin.command("ping")
        db_status = "connected"
    except Exception:
        db_status = "disconnected"

    return {
        "success": True,
        "status": "healthy",
        "database": db_status,
        "api": "running",
        "version": "2.0.0",
    }

# ============================================
# STUDENT AUTH — Microsoft OAuth
# ============================================
from auth.auth_routes import router as student_auth_router

app.include_router(student_auth_router, prefix="/api/auth/student", tags=["Student Auth (OAuth)"])

logger.info("✅ Student OAuth router loaded")

# ============================================
# STAFF AUTH — Unified login (no signup)
# ============================================
from auth.staff_routes import router as staff_auth_router

app.include_router(staff_auth_router, prefix="/api/auth/staff", tags=["Staff Auth"])

logger.info("✅ Staff auth router loaded")

# ============================================
# CDC AUTH — Legacy CDC login (no signup)
# ============================================
from app_cdc.routes import auth as cdc_auth

app.include_router(cdc_auth.router, prefix="/api/auth/cdc", tags=["CDC Auth"])

logger.info("✅ CDC auth router loaded")

# ============================================
# STUDENT FEATURE ROUTERS
# ============================================
from applications.application_routes import router as application_router
from calendar_api.calendar_routes import router as calendar_router
from notifications.notification_routes import router as notification_router
from analytics.analytics_routes import router as analytics_router
from documents.document_routes import router as document_router
from drives.drive_routes import router as drive_router
from profiles.profile_routes import router as profile_router
from support.support_routes import router as support_router

app.include_router(application_router, prefix="/api/student", tags=["Student Applications"])
app.include_router(calendar_router, prefix="/api/student", tags=["Student Calendar"])
app.include_router(notification_router, prefix="/api/student", tags=["Student Notifications"])
app.include_router(analytics_router, prefix="/api/student", tags=["Student Analytics"])
app.include_router(document_router, prefix="/api/student", tags=["Student Documents"])
app.include_router(drive_router, prefix="/api/student", tags=["Student Drives"])
app.include_router(profile_router, prefix="/api/student", tags=["Student Profile"])
app.include_router(support_router, prefix="/api/student", tags=["Student Support"])

logger.info("✅ Student feature routers loaded")

# ============================================
# CDC / ADMIN FEATURE ROUTERS
# ============================================
from app_cdc.routes import notifications as cdc_notifications
from app_cdc.routes import dashboard as cdc_dashboard

app.include_router(cdc_notifications.router, prefix="/api/cdc", tags=["CDC Notifications"])
app.include_router(cdc_dashboard.router, prefix="/api/cdc", tags=["CDC Dashboard"])

logger.info("✅ CDC feature routers loaded")

# ============================================
# RECRUITER AUTH (legacy — admin routes)
# ============================================
from auth.admin_routes import router as recruiter_router

app.include_router(recruiter_router, prefix="/api/auth/recruiter", tags=["Recruiter Auth"])

logger.info("✅ Recruiter router loaded")

# ============================================
# SYSTEM ROUTES
# ============================================
@app.get("/api/version", tags=["System"])
async def get_version():
    return {
        "version": "2.0.0",
        "type": "unified",
        "auth": {
            "student": "Microsoft OAuth",
            "staff": "Email + Password (pre-created accounts)",
        },
    }


@app.get("/api/roles", tags=["System"])
async def get_roles():
    return {
        "student": {"auth": "microsoft_oauth", "signup": False},
        "staff_roles": [
            {"id": r, "auth": "password", "signup": False}
            for r in settings.STAFF_ROLES
        ],
    }

# ============================================
# APPLICATION STARTUP
# ============================================
if __name__ == "__main__":
    logger.info("=" * 60)
    logger.info("🚀 HireHub Unified Backend v2.0")
    logger.info(f"🌐 Server:   http://{settings.API_HOST}:{settings.API_PORT}")
    logger.info(f"📖 API Docs: http://localhost:{settings.API_PORT}/docs")
    logger.info(f"🔗 Frontend: {settings.FRONTEND_URL}")
    logger.info("=" * 60)

    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG,
        log_level="info",
    )
