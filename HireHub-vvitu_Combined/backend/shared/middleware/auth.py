"""
Unified Authentication Middleware
Works with the unified JWT tokens created by the auth system
"""
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from shared.core.config import SECRET_KEY, ALGORITHM
from shared.core.database import users

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Base authentication - validates token and returns user info
    Works for all user types (student, cdc_member)
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email = payload.get("email")
        role = payload.get("role")
        roll_number = payload.get("rollNumber")

        if not email:
            raise HTTPException(401, "Invalid token")

        return {
            "email": email,
            "role": role,
            "rollNumber": roll_number
        }

    except JWTError:
        raise HTTPException(401, "Invalid or expired token")


def require_student(token: str = Depends(oauth2_scheme)):
    """Student authentication - requires student role"""
    user = get_current_user(token)
    
    if user.get("role") != "student":
        raise HTTPException(403, "Student access required")
    
    return user


def require_cdc_member(token: str = Depends(oauth2_scheme)):
    """CDC Member authentication - requires cdc_member role"""
    user = get_current_user(token)
    
    if user.get("role") != "cdc_member":
        raise HTTPException(403, "CDC Member access required")
    
    return user
