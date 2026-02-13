"""
Staff Login Route — Unified login for ALL staff roles.
No signup. Role comes from DB, not from frontend.
"""

from fastapi import APIRouter, HTTPException, Request
from datetime import datetime, timedelta
from jose import jwt
import bcrypt
from slowapi import Limiter
from slowapi.util import get_remote_address
import logging

from schemas.auth_schema import LoginSchema
from core.database import users
from core.config import settings, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(tags=["Staff Auth"])
limiter = Limiter(key_func=get_remote_address)
logger = logging.getLogger(__name__)


STAFF_ROLES = set(settings.STAFF_ROLES)


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(
        password.encode("utf-8"),
        hashed.encode("utf-8")
    )


def create_access_token(data: dict):
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = data.copy()
    payload.update({"exp": expire})
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


@router.post("/login")
@limiter.limit("10/minute")
def staff_login(request: Request, data: LoginSchema):
    """
    Unified staff login.
    - Looks up user by email
    - Verifies password
    - Role comes ONLY from DB — frontend 'role' param is ignored
    - Only staff roles (not 'student') are allowed through this endpoint
    """
    user = users.find_one({"email": data.email})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Must be a staff role
    db_role = user.get("role", "")
    if db_role not in STAFF_ROLES:
        raise HTTPException(
            status_code=403,
            detail="This login is for staff only. Students must use Microsoft login."
        )

    if not user.get("password"):
        raise HTTPException(status_code=401, detail="Account not properly configured. Contact admin.")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Update last login
    users.update_one(
        {"_id": user["_id"]},
        {"$set": {"lastLogin": datetime.utcnow()}}
    )

    token = create_access_token({
        "email": user["email"],
        "role": db_role,  # Role from DB, NOT from frontend
        "name": user.get("name", user.get("firstName", "")),
    })

    logger.info(f"Staff login: {user['email']} as {db_role}")

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": db_role,
        "name": user.get("name", user.get("firstName", "")),
        "email": user["email"],
    }
