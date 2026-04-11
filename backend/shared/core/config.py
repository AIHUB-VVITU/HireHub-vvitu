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
        "http://localhost:5175",      # Vite default dev port
        "http://127.0.0.1:5175",
        "http://localhost:5176",      # Alternative dev ports
        "http://127.0.0.1:5176",
        "http://localhost:5177",
        "http://127.0.0.1:5177",
        "http://localhost:5178",
        "http://127.0.0.1:5178",
        "http://localhost:5179",
        "http://127.0.0.1:5179",
        "http://localhost:5180",
        "http://127.0.0.1:5180",
        "http://localhost:5181",
        "http://127.0.0.1:5181",
        "http://localhost:5182",
        "http://127.0.0.1:5182",
        "http://localhost:5183",
        "http://127.0.0.1:5183",
        "http://localhost:5184",
        "http://127.0.0.1:5184",
    ]
    
    # ========================================
    # EMAIL CONFIGURATION (OPTIONAL)
    # ========================================
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None

    # ========================================
    # EDUCATION LOOKUP CONFIGURATION
    # ========================================
    EDUCATION_LOOKUP_PROVIDER: str = "official_or_public_live"
    EDUCATION_LOOKUP_API_URL: Optional[str] = None
    EDUCATION_LOOKUP_REQUIRE_OFFICIAL_ONLY: bool = False
    DATA_GOV_API_KEY: Optional[str] = None
    DATA_GOV_SCHOOL_RESOURCE_ID: Optional[str] = None
    DATA_GOV_COLLEGE_RESOURCE_ID: Optional[str] = None
    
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
