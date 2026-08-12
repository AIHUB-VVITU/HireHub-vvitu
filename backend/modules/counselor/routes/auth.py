"""
Counselor Authentication Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt
from bson import ObjectId

from shared.core.database import users, profiles
from shared.core.config import settings, ACCESS_TOKEN_EXPIRE_MINUTES
from shared.middleware.auth import require_counselor
from shared.core.onboarding_contract import (
    COUNSELOR_ONBOARDING_STATUS,
    ONBOARDING_AUTH_POLICY,
    get_counselor_branch_passkeys,
)
from modules.counselor.models.counselor import (
    CounselorCreate,
    CounselorLogin,
    CounselorOnboardingForm,
    CounselorOnboardingStatusResponse,
    CounselorResponse,
    Token,
)

router = APIRouter(prefix="/api/counselor/auth")

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings (same 8h lifetime + FE silent refresh as other roles)
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = "HS256"


def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password):
    return pwd_context.hash(password)


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def _get_counselor_from_current_user(current_user: dict):
    counselor = None
    sub = current_user.get("sub")
    if sub:
        try:
            counselor = users.find_one({"_id": ObjectId(sub), "role": "counselor"})
        except Exception:
            counselor = None

    if not counselor:
        counselor = users.find_one({"email": current_user.get("email"), "role": "counselor"})

    return counselor


def _get_branch_for_passkey(passkey: str):
    normalized_passkey = str(passkey or "").strip()
    if not normalized_passkey:
        return None

    passkey_map = get_counselor_branch_passkeys()
    for branch, expected_passkey in passkey_map.items():
        if str(expected_passkey).strip() == normalized_passkey:
            return branch.upper()

    return None


@router.post("/signup", response_model=dict)
async def signup(counselor_data: CounselorCreate):
    """
    Register new counselor account
    Creates new counselor account (requires admin approval in production)
    """
    # Check if email already exists
    if ONBOARDING_AUTH_POLICY.get("counselorRequireOAuthOnly"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Counselor onboarding must use Google OAuth. Manual signup is disabled."
        )

    existing_user = users.find_one({"email": counselor_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash password
    hashed_password = get_password_hash(counselor_data.password)
    
    # Create counselor user
    counselor_doc = {
        "firstName": counselor_data.firstName,
        "lastName": counselor_data.lastName,
        "name": f"{counselor_data.firstName} {counselor_data.lastName}",
        "email": counselor_data.email,
        "password": hashed_password,
        "role": "counselor",
        "phone": counselor_data.phone,
        "department": counselor_data.department,
        "specialization": counselor_data.specialization,
        "employeeId": counselor_data.employeeId,
        "assignedStudents": [],  # List of student emails
        "isActive": True,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = users.insert_one(counselor_doc)
    
    return {
        "success": True,
        "message": "Counselor account created successfully",
        "counselorId": str(result.inserted_id)
    }


@router.post("/login", response_model=Token)
async def login(credentials: CounselorLogin):
    """
    Counselor login with email and password
    Returns JWT token and counselor profile
    """
    # Find counselor
    if ONBOARDING_AUTH_POLICY.get("counselorRequireOAuthOnly"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Counselor onboarding must use Google OAuth. Manual login is disabled for onboarding flow."
        )

    counselor = users.find_one({
        "email": credentials.email,
        "role": "counselor"
    })
    
    if not counselor:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Verify password
    if not verify_password(credentials.password, counselor["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Check if account is active
    if not counselor.get("isActive", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Contact administrator."
        )
    
    # Count assigned students
    assigned_count = len(counselor.get("assignedStudents", []))
    
    # Create access token
    token_data = {
        "sub": str(counselor["_id"]),
        "email": counselor["email"],
        "role": "counselor",
        "specialization": counselor.get("specialization")
    }
    access_token = create_access_token(token_data)
    
    # Prepare counselor response
    counselor_response = CounselorResponse(
        id=str(counselor["_id"]),
        firstName=counselor.get("firstName", ""),
        lastName=counselor.get("lastName", ""),
        name=counselor.get("name", f"{counselor.get('firstName', '')} {counselor.get('lastName', '')}"),
        email=counselor["email"],
        role="counselor",
        phone=counselor.get("phone"),
        department=counselor.get("department"),
        specialization=counselor.get("specialization"),
        employeeId=counselor.get("employeeId"),
        assignedStudentsCount=assigned_count,
        createdAt=counselor.get("createdAt", datetime.utcnow())
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=counselor_response
    )


@router.get("/onboarding/status", response_model=CounselorOnboardingStatusResponse)
async def get_onboarding_status(current_user: dict = Depends(require_counselor)):
    """Get counselor onboarding completion status after OAuth login."""
    counselor = _get_counselor_from_current_user(current_user)

    if not counselor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Counselor not found")

    onboarding_status = counselor.get("onboardingStatus", COUNSELOR_ONBOARDING_STATUS["DRAFT"])
    is_complete = bool(counselor.get("isOnboardingComplete", onboarding_status == COUNSELOR_ONBOARDING_STATUS["ACTIVE"]))

    return CounselorOnboardingStatusResponse(
        onboardingStatus=onboarding_status,
        isOnboardingComplete=is_complete,
        isActive=bool(counselor.get("isActive", False)),
        email=counselor.get("email", ""),
        name=counselor.get("name"),
        branch=counselor.get("branch") or counselor.get("department"),
        title=counselor.get("title"),
        designation=counselor.get("designation"),
        collegeEmail=counselor.get("collegeEmail"),
        phone=counselor.get("phone"),
        profilePicture=counselor.get("profilePicture"),
    )


@router.post("/onboarding/resolve-passkey", response_model=dict)
async def resolve_passkey(data: dict, current_user: dict = Depends(require_counselor)):
    """Resolve a counselor branch from the configured passkey without exposing the mapping."""
    counselor = _get_counselor_from_current_user(current_user)
    if not counselor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Counselor not found")

    branch = _get_branch_for_passkey(data.get("passkey"))
    if not branch:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid department passkey")

    return {
        "branch": branch,
        "isValid": True,
    }


@router.post("/onboarding/complete", response_model=CounselorOnboardingStatusResponse)
async def complete_onboarding(data: CounselorOnboardingForm, current_user: dict = Depends(require_counselor)):
    """Complete counselor verification form and activate role permissions."""
    counselor = _get_counselor_from_current_user(current_user)

    if not counselor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Counselor not found")

    branch = _get_branch_for_passkey(data.passkey)
    if not branch:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid department passkey")

    now = datetime.utcnow()
    full_name = (data.name or counselor.get("name") or "").strip()
    updates = {
        "name": full_name or counselor.get("name") or counselor.get("email"),
        "title": data.title.strip(),
        "branch": branch,
        "department": branch,
        "designation": data.designation.strip(),
        "collegeEmail": str(data.collegeEmail).strip().lower(),
        "phone": data.phone.strip(),
        "profilePicture": (data.profilePicture or counselor.get("profilePicture")),
        "onboardingStatus": COUNSELOR_ONBOARDING_STATUS["ACTIVE"],
        "isOnboardingComplete": True,
        "isActive": True,
        "onboardingCompletedAt": now,
        "updatedAt": now,
    }
    users.update_one({"_id": counselor["_id"]}, {"$set": updates})
    updated = users.find_one({"_id": counselor["_id"]})

    return CounselorOnboardingStatusResponse(
        onboardingStatus=updated.get("onboardingStatus", COUNSELOR_ONBOARDING_STATUS["ACTIVE"]),
        isOnboardingComplete=bool(updated.get("isOnboardingComplete", True)),
        isActive=bool(updated.get("isActive", True)),
        email=updated.get("email", ""),
        name=updated.get("name"),
        branch=updated.get("branch") or updated.get("department"),
        title=updated.get("title"),
        designation=updated.get("designation"),
        collegeEmail=updated.get("collegeEmail"),
        phone=updated.get("phone"),
        profilePicture=updated.get("profilePicture"),
    )


@router.get("/me", response_model=CounselorResponse)
async def get_current_counselor(current_user: dict):
    """
    Get current counselor profile
    Requires valid JWT token
    """
    if current_user.get("role") != "counselor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized as counselor"
        )
    
    counselor = users.find_one({"_id": ObjectId(current_user["sub"])})
    
    if not counselor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Counselor not found"
        )
    
    assigned_count = len(counselor.get("assignedStudents", []))
    
    return CounselorResponse(
        id=str(counselor["_id"]),
        firstName=counselor.get("firstName", ""),
        lastName=counselor.get("lastName", ""),
        name=counselor.get("name", ""),
        email=counselor["email"],
        role="counselor",
        phone=counselor.get("phone"),
        specialization=counselor.get("specialization"),
        employeeId=counselor.get("employeeId"),
        assignedStudentsCount=assigned_count,
        profilePicture=counselor.get("profilePicture"),
        createdAt=counselor.get("createdAt", datetime.utcnow())
    )


@router.get("/profile/me", response_model=dict)
async def get_counselor_profile(current_user: dict = Depends(require_counselor)):
    """Return counselor profile data for the navbar/avatar and profile page."""
    counselor = _get_counselor_from_current_user(current_user)

    if not counselor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Counselor not found"
        )

    # Counselee metrics: year of study, academic batch, branch
    assigned_emails = counselor.get("assignedStudents") or []
    assigned_emails = [str(e).strip().lower() for e in assigned_emails if str(e).strip()]
    year_breakdown = {"1": 0, "2": 0, "3": 0, "4": 0, "unknown": 0}
    branch_breakdown = {}
    batch_breakdown = {}

    if assigned_emails:
        for profile in profiles.find({"email": {"$in": assigned_emails}}):
            meta = profile.get("studentEmailMeta") if isinstance(profile.get("studentEmailMeta"), dict) else {}
            admission = profile.get("admissionYear") or meta.get("admissionYear")
            try:
                admission = int(admission) if admission not in (None, "") else None
            except Exception:
                admission = None

            year_label = str(profile.get("year") or profile.get("currentYear") or "")
            year_number = None
            lowered = year_label.lower()
            if "first" in lowered or lowered.startswith("1"):
                year_number = 1
            elif "second" in lowered or lowered.startswith("2"):
                year_number = 2
            elif "third" in lowered or lowered.startswith("3"):
                year_number = 3
            elif "final" in lowered or "fourth" in lowered or lowered.startswith("4"):
                year_number = 4
            elif admission:
                now = datetime.utcnow()
                anchor = now.year if now.month >= 7 else now.year - 1
                year_number = max(1, min(4, anchor - admission + 1))

            if year_number in (1, 2, 3, 4):
                year_breakdown[str(year_number)] += 1
            else:
                year_breakdown["unknown"] += 1

            branch_key = (
                profile.get("programCode")
                or meta.get("programCode")
                or profile.get("branchName")
                or profile.get("branch")
                or "Unknown"
            )
            branch_key = str(branch_key).strip() or "Unknown"
            branch_breakdown[branch_key] = branch_breakdown.get(branch_key, 0) + 1

            # Academic batch like "2023-2027" (admission → graduation for 4-year program)
            batch_raw = str(profile.get("batch") or meta.get("batch") or "").strip()
            batch_key = None
            if admission:
                batch_key = f"{admission}-{admission + 4}"
            elif batch_raw:
                # Accept "2023-2027", "2023–2027", or a single start year
                cleaned = batch_raw.replace("–", "-").replace("—", "-")
                if "-" in cleaned:
                    parts = [p.strip() for p in cleaned.split("-") if p.strip()]
                    if len(parts) >= 2 and parts[0].isdigit():
                        start = int(parts[0])
                        end = int(parts[1]) if parts[1].isdigit() else start + 4
                        batch_key = f"{start}-{end}"
                elif cleaned.isdigit():
                    start = int(cleaned)
                    batch_key = f"{start}-{start + 4}"
            if not batch_key:
                batch_key = "Unknown"
            batch_breakdown[batch_key] = batch_breakdown.get(batch_key, 0) + 1

    return {
        "success": True,
        "id": str(counselor.get("_id")),
        "firstName": counselor.get("firstName", ""),
        "lastName": counselor.get("lastName", ""),
        "name": counselor.get("name", ""),
        "email": counselor.get("email", ""),
        "role": "counselor",
        "phone": counselor.get("phone"),
        "department": counselor.get("department"),
        "branch": counselor.get("branch") or counselor.get("department"),
        "designation": counselor.get("designation"),
        "title": counselor.get("title"),
        "collegeEmail": counselor.get("collegeEmail"),
        "profilePicture": counselor.get("profilePicture"),
        "assignedStudentsCount": len(counselor.get("assignedStudents", [])),
        "yearBreakdown": year_breakdown,
        "branchBreakdown": branch_breakdown,
        "batchBreakdown": batch_breakdown,
        "onboardingStatus": counselor.get("onboardingStatus"),
        "isOnboardingComplete": counselor.get("isOnboardingComplete", False),
        "isActive": counselor.get("isActive", False),
    }
