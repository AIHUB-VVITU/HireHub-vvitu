from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from shared.core.config import SECRET_KEY, ALGORITHM
from shared.core.database import users, profiles
from shared.core.onboarding_contract import STUDENT_ONBOARDING_STATUS

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def _resolve_roll(email: str, token_roll=None):
    if token_roll:
        return token_roll
    profile = profiles.find_one({"email": email}) or {}
    return (
        profile.get("rollNumber")
        or profile.get("rollNo")
        or profile.get("rollno")
    )


def student_auth(token: str = Depends(oauth2_scheme)):
    """Student authentication dependency with onboarding gate.

    Requires DB role == student. Blocks pending_login_approval.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email = payload.get("email")
        if not email:
            raise HTTPException(401, "Invalid token")

        student = users.find_one({"email": email, "role": "student"})
        if not student:
            raise HTTPException(403, "Student access required")

        if student.get("onboardingStatus") == STUDENT_ONBOARDING_STATUS["PENDING_LOGIN_APPROVAL"]:
            raise HTTPException(403, "Student login pending counselor approval")

        roll = _resolve_roll(email, payload.get("rollNumber") or student.get("rollNumber"))

        return {
            "email": email,
            "role": "student",
            "rollNumber": roll,
            "sub": str(student.get("_id")),
        }

    except HTTPException:
        raise
    except JWTError:
        raise HTTPException(401, "Invalid or expired token")


def admin_auth(token: str = Depends(oauth2_scheme)):
    """Admin authentication middleware"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email = payload.get("email")
        if not email:
            raise HTTPException(401, "Invalid token")

        admin = users.find_one({"email": email, "role": "admin"})
        if not admin:
            raise HTTPException(403, "Admin access required")

        return {
            "email": email,
            "role": "admin",
            "sub": str(admin.get("_id")),
        }

    except HTTPException:
        raise
    except JWTError:
        raise HTTPException(401, "Invalid or expired token")
