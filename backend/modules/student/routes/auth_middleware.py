from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from shared.core.config import SECRET_KEY, ALGORITHM
from shared.core.database import users
from shared.core.onboarding_contract import STUDENT_ONBOARDING_STATUS

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def student_auth(token: str = Depends(oauth2_scheme)):
    """Student authentication dependency with onboarding gate.

    Blocks students whose onboardingStatus is `pending_login_approval`.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email = payload.get("email")
        role = payload.get("role")
        roll = payload.get("rollNumber")

        if not email:
            raise HTTPException(401, "Invalid token")

        # If this token belongs to a student, enforce onboarding gate
        if role == "student":
            student = users.find_one({"email": email, "role": "student"})
            if student:
                if student.get("onboardingStatus") == STUDENT_ONBOARDING_STATUS["PENDING_LOGIN_APPROVAL"]:
                    raise HTTPException(403, "Student login pending counselor approval")

        return {
            "email": email,
            "role": role,
            "rollNumber": roll  # may be None, that's OK
        }

    except JWTError:
        raise HTTPException(401, "Invalid or expired token")


def admin_auth(token: str = Depends(oauth2_scheme)):
    """Admin authentication middleware"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email = payload.get("email")
        role = payload.get("role")

        if not email:
            raise HTTPException(401, "Invalid token")
        
        # Check if user is admin
        if role != "admin":
            raise HTTPException(403, "Admin access required")

        return {
            "email": email,
            "role": role
        }

    except JWTError:
        raise HTTPException(401, "Invalid or expired token")
