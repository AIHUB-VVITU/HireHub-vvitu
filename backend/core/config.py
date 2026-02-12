# core/config.py

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # -------------------------
    # JWT SETTINGS
    # -------------------------
    SECRET_KEY: str = "SUPER_SECRET_KEY_CHANGE_ME"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # -------------------------
    # MONGODB SETTINGS
    # -------------------------
    MONGO_URL: str = "mongodb://localhost:27017"
    DB_NAME: str = "hirehub_db"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()

# -------------------------
# EXPORT VARIABLES
# -------------------------
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES

MONGO_URL = settings.MONGO_URL
DB_NAME = settings.DB_NAME
