# core/config.py - Unified HireHub Configuration

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Unified Application Settings for HireHub"""
    
    # =============================================
    # SERVER CONFIGURATION
    # =============================================
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    DEBUG: bool = True
    
    # =============================================
    # DATABASE CONFIGURATION
    # =============================================
    MONGO_URL: str = "mongodb://localhost:27017"
    DB_NAME: str = "hirehub_unified_db"
    MONGODB_URL: str = MONGO_URL  # Alias for compatibility
    DATABASE_NAME: str = DB_NAME  # Alias for compatibility
    
    # =============================================
    # JWT & AUTHENTICATION
    # =============================================
    SECRET_KEY: str = "SUPER_SECRET_KEY_CHANGE_ME_IN_PRODUCTION"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # =============================================
    # MICROSOFT OAUTH (Student Login)
    # =============================================
    MS_CLIENT_ID: str = ""
    MS_CLIENT_SECRET: str = ""
    MS_TENANT_ID: str = "common"
    MS_REDIRECT_URI: str = "http://localhost:8000/api/auth/student/oauth/callback"
    COLLEGE_EMAIL_DOMAIN: str = "vvit.net"  # Only allow this domain for students
    
    # =============================================
    # FRONTEND CONFIGURATION
    # =============================================
    FRONTEND_URL: str = "http://localhost:5173"
    
    # =============================================
    # EMAIL CONFIGURATION (Optional)
    # =============================================
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: Optional[int] = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    
    # =============================================
    # ROLES & PERMISSIONS
    # =============================================
    AVAILABLE_ROLES: list = [
        "student", "cdc_admin", "cdc_director", "cdc_member",
        "hod", "counsellor", "cdc_incharge", "parents", "outreach"
    ]
    
    STAFF_ROLES: list = [
        "cdc_admin", "cdc_director", "cdc_member",
        "hod", "counsellor", "cdc_incharge", "parents", "outreach"
    ]
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Create settings instance
settings = Settings()

# =============================================
# EXPORT VARIABLES FOR COMPATIBILITY
# =============================================
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES

MONGO_URL = settings.MONGO_URL
DB_NAME = settings.DB_NAME
