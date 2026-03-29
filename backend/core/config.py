"""
COMPATIBILITY LAYER - Deprecated
This file exists for backward compatibility only.
All new code should import from shared.core.config
"""

# Import everything from the new location
from shared.core.config import (
    Settings,
    settings,
    SECRET_KEY,
    ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    MONGO_URL,
    DB_NAME
)

__all__ = [
    'Settings',
    'settings',
    'SECRET_KEY',
    'ALGORITHM',
    'ACCESS_TOKEN_EXPIRE_MINUTES',
    'MONGO_URL',
    'DB_NAME'
]
