from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
import uvicorn

from app.config import settings
from app.database import Database
from app.routes import auth, notifications, dashboard

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="CDC Member Dashboard API",
    description="Backend API for Career Development Cell placement management system",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize database connection on startup"""
    logger.info("🚀 Starting CDC Dashboard API...")
    await Database.connect_db()
    logger.info("✅ Application startup complete")


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Close database connection on shutdown"""
    logger.info("👋 Shutting down CDC Dashboard API...")
    await Database.close_db()
    logger.info("✅ Application shutdown complete")


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle all uncaught exceptions"""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "message": "Internal server error",
                "code": "INTERNAL_ERROR",
                "statusCode": 500
            }
        }
    )


# Health check endpoint
@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint"""
    return {
        "success": True,
        "message": "CDC Member Dashboard API is running",
        "version": "1.0.0",
        "status": "healthy"
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Detailed health check"""
    try:
        # Test database connection
        db = Database.get_database()
        await db.command('ping')
        db_status = "connected"
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        db_status = "disconnected"
    
    return {
        "success": True,
        "status": "healthy",
        "database": db_status,
        "timestamp": str(Database.get_database().command('serverStatus')['localTime'])
    }


# Include routers
app.include_router(auth.router)
app.include_router(notifications.router)
app.include_router(dashboard.router)


# Run server
if __name__ == "__main__":
    logger.info(f"🌐 Starting server on {settings.API_HOST}:{settings.API_PORT}")
    logger.info(f"📖 API Documentation: http://localhost:{settings.API_PORT}/docs")
    logger.info(f"🔗 Frontend URL: {settings.FRONTEND_URL}")
    
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG,
        log_level="info"
    )
