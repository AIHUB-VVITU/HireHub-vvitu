"""
Unified Authentication Middleware
Works with the unified JWT tokens created by the auth system
"""
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from bson import ObjectId
from shared.core.config import SECRET_KEY, ALGORITHM
from shared.core.database import users

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Base authentication - validates token and returns user info
    Works for all user types (student, cdc_member, cdc_director)
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        sub = payload.get("sub")  # User ID
        email = payload.get("email")
        role = payload.get("role")
        roll_number = payload.get("rollNumber")
        department = payload.get("department")
        specialization = payload.get("specialization")

        if not email:
            raise HTTPException(401, "Invalid token")

        return {
            "sub": sub,
            "email": email,
            "role": role,
            "rollNumber": roll_number,
            "department": department,
            "specialization": specialization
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
    """
    CDC Member authentication - requires cdc_member or cdc_director role
    CDC Directors have all CDC Member permissions plus additional privileges
    """
    user = get_current_user(token)
    
    role = user.get("role")
    if role not in ["cdc_member", "cdc_director"]:
        raise HTTPException(403, "CDC Member access required")
    
    return user


def require_cdc_director(token: str = Depends(oauth2_scheme)):
    """CDC Director authentication - requires cdc_director role (director-only operations)"""
    user = get_current_user(token)
    
    if user.get("role") != "cdc_director":
        raise HTTPException(403, "CDC Director access required")
    
    return user


def require_hod(token: str = Depends(oauth2_scheme)):
    """HOD authentication - requires hod role"""
    user = get_current_user(token)
    
    if user.get("role") != "hod":
        raise HTTPException(403, "HOD access required")

    # Fallback for tokens that do not include `sub`/`department`.
    hod_user = None
    sub = user.get("sub")
    if sub:
        try:
            hod_user = users.find_one({"_id": ObjectId(sub), "role": "hod"})
        except Exception:
            hod_user = None

    if not hod_user:
        email = user.get("email")
        if email:
            hod_user = users.find_one({"email": email, "role": "hod"})

    if hod_user:
        if not user.get("sub"):
            user["sub"] = str(hod_user.get("_id"))

        department = user.get("department") or hod_user.get("department") or hod_user.get("branch")
        if isinstance(department, str):
            department = department.strip()
        user["department"] = department

    if not user.get("department"):
        raise HTTPException(403, "HOD department mapping missing. Contact administrator.")
    
    return user


def require_counselor(token: str = Depends(oauth2_scheme)):
    """Counselor authentication - requires counselor role"""
    user = get_current_user(token)
    
    if user.get("role") != "counselor":
        raise HTTPException(403, "Counselor access required")
    
    return user


def require_onboarding_complete(token: str = Depends(oauth2_scheme)):
    """Require that a student has completed onboarding (approved + verified).

    Returns the decoded token user dict on success. Raises 403 with rejection reason when gated.
    """
    user = get_current_user(token)

    if user.get("role") != "student":
        raise HTTPException(403, "Student access required")

    # Ensure DB record indicates onboarding complete
    try:
        db_user = users.find_one({"email": user.get("email"), "role": "student"})
    except Exception:
        db_user = None

    if not db_user:
        raise HTTPException(404, "Student record not found")

    # If explicitly allowed
    if db_user.get("isOnboardingComplete"):
        return user

    # Otherwise, build informative rejection message
    last_login_rej = db_user.get("lastLoginRejection")
    last_personal_rej = db_user.get("lastPersonalDataRejection")
    reason = None
    if last_login_rej and isinstance(last_login_rej, dict):
        reason = last_login_rej.get("rejectionReason")
    elif last_personal_rej and isinstance(last_personal_rej, dict):
        reason = last_personal_rej.get("rejectionReason")

    detail = "Onboarding incomplete. Contact your counselor for approval."
    if reason:
        detail = f"Onboarding blocked: {reason}"

    raise HTTPException(403, detail)


def require_parent(token: str = Depends(oauth2_scheme)):
    """Parent authentication - requires parent role and extracts childEmail"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        sub = payload.get("sub")
        email = payload.get("email")
        role = payload.get("role")
        child_email = payload.get("childEmail")  # Extract childEmail from token

        if not email or role != "parent":
            raise HTTPException(403, "Parent access required")

        # Fallback for older tokens that may not carry childEmail.
        if not child_email:
            parent_user = None
            if sub:
                try:
                    parent_user = users.find_one({"_id": ObjectId(sub)})
                except Exception:
                    parent_user = None
            if not parent_user:
                parent_user = users.find_one({"email": email, "role": "parent"})
            if parent_user:
                child_email = parent_user.get("childEmail")

        if isinstance(child_email, str):
            child_email = child_email.strip().lower()
        
        return {
            "sub": sub,
            "email": email,
            "role": role,
            "childEmail": child_email
        }

    except JWTError:
        raise HTTPException(401, "Invalid or expired token")


def require_alumni(token: str = Depends(oauth2_scheme)):
    """Alumni authentication - requires alumni role"""
    user = get_current_user(token)
    
    if user.get("role") != "alumni":
        raise HTTPException(403, "Alumni access required")
    
    return user
