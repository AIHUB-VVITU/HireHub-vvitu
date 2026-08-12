"""
Shared JWT refresh for all roles (password + OAuth Google/Microsoft).
Issues a new access token while the current one is still valid.
"""
from datetime import datetime, timedelta
from typing import Any

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from jose import jwt

from shared.core.config import ACCESS_TOKEN_EXPIRE_MINUTES, ALGORITHM, SECRET_KEY
from shared.core.database import users
from shared.middleware.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _create_access_token(data: dict[str, Any]) -> str:
    now = datetime.utcnow()
    payload = data.copy()
    payload.update({
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "iat": now,
        "jti": str(ObjectId()),
    })
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


@router.post("/refresh")
def refresh_access_token(current_user: dict = Depends(get_current_user)):
    """
    Replace the caller's JWT with a fresh one (same claims, new expiry).
    Call while the existing token is still valid (e.g. ~1 minute before expiry).
    """
    email = current_user.get("email")
    role = current_user.get("role")
    if not email or not role:
        raise HTTPException(status_code=401, detail="Invalid token claims")

    query: dict[str, Any] = {"email": email, "role": role}
    sub = current_user.get("sub")
    user_doc = None
    if sub:
        try:
            user_doc = users.find_one({"_id": ObjectId(sub), "role": role})
        except Exception:
            user_doc = None
    if not user_doc:
        user_doc = users.find_one(query)

    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")

    access_token = _create_access_token({
        "sub": str(user_doc["_id"]),
        "email": email,
        "role": role,
        "rollNumber": user_doc.get("rollNumber") or current_user.get("rollNumber"),
        "department": user_doc.get("department") or current_user.get("department"),
        "specialization": user_doc.get("specialization") or current_user.get("specialization"),
        "childEmail": user_doc.get("childEmail"),
        "name": user_doc.get("name"),
        "onboardingStatus": user_doc.get("onboardingStatus"),
        "isOnboardingComplete": user_doc.get("isOnboardingComplete"),
        "isActive": user_doc.get("isActive"),
    })

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in_minutes": ACCESS_TOKEN_EXPIRE_MINUTES,
    }
