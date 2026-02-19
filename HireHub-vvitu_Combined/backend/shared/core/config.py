"""
Unified Configuration for HireHub
Supports both Student and CDC modules
"""

from pydantic_settings import BaseSettings
from typing import List, Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # ========================================
    # DATABASE CONFIGURATION (UNIFIED)
    # ========================================
    MONGO_URL: str = "mongodb://localhost:27017"
    DB_NAME: str = "hirehub_unified_db"  # Single unified database
    
    # ========================================
    # JWT/AUTHENTICATION (UNIFIED)
    # ========================================
    SECRET_KEY: str = "SUPER_SECRET_KEY_CHANGE_ME"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # ========================================
    # SERVER CONFIGURATION
    # ========================================
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    DEBUG: bool = True
    
    # ========================================
    # CORS CONFIGURATION
    # ========================================
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",      # Student frontend
        "http://127.0.0.1:5173",
        "http://localhost:5174",      # CDC frontend (if separate)
        "http://127.0.0.1:5174",
    ]
    
    # ========================================
    # EMAIL CONFIGURATION (OPTIONAL)
    # ========================================
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"


# Create settings instance
settings = Settings()

# Export commonly used settings
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES
MONGO_URL = settings.MONGO_URL
DB_NAME = settings.DB_NAME
