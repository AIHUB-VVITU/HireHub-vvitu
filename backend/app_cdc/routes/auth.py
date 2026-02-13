"""
CDC Authentication Routes
Login only — no signup. Staff accounts are pre-created in DB.
"""

from fastapi import APIRouter, HTTPException, Request
from datetime import datetime, timedelta
from jose import jwt
import bcrypt
from slowapi import Limiter
from slowapi.util import get_remote_address

from schemas.auth_schema import LoginSchema
from core.database import users
from core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(tags=["CDC Auth"])
limiter = Limiter(key_func=get_remote_address)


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
def cdc_login(request: Request, data: LoginSchema):
    """CDC member login — pre-created accounts only"""
    user = users.find_one({"email": data.email, "role": {"$in": ["cdc", "cdc_admin", "cdc_director", "cdc_member"]}})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    db_role = user.get("role", "cdc")

    token = create_access_token({
        "email": user["email"],
        "role": db_role,
        "name": user.get("name", "")
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": db_role,
        "name": user.get("name", "")
    }


@router.get("/me")
def get_cdc_profile(request: Request):
    """Get current CDC member profile"""
    return {"message": "CDC profile endpoint", "role": "cdc"}
