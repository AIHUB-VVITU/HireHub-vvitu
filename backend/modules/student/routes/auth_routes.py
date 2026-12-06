from fastapi import APIRouter, HTTPException, Request, Depends
from datetime import datetime, timedelta
from jose import jwt
import bcrypt
from slowapi import Limiter
from slowapi.util import get_remote_address

from modules.student.schemas.auth_schema import SignupSchema, LoginSchema, TokenSchema
from shared.middleware.auth import get_current_user
from shared.core.onboarding_contract import STUDENT_ONBOARDING_STATUS, ONBOARDING_AUTH_POLICY
from shared.core.database import users, profiles
from shared.core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(prefix="/auth", tags=["Authentication"])
limiter = Limiter(key_func=get_remote_address)


# ------------------------
# PASSWORD HELPERS
# ------------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(
        password.encode("utf-8"),
        hashed.encode("utf-8")
    )


# ------------------------
# JWT
# ------------------------
def create_access_token(data: dict):
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = data.copy()
    payload.update({"exp": expire})
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# ------------------------
# SIGNUP
# ------------------------
# RATE LIMIT: 5 signups per hour per IP to prevent spam account creation
@router.post("/signup")
@limiter.limit("5/hour")
def signup(request: Request, data: SignupSchema):
    if ONBOARDING_AUTH_POLICY.get("studentRequireOAuthOnly"):
        raise HTTPException(
            status_code=403,
            detail="Student onboarding must use Microsoft OAuth. Manual signup is disabled.",
        )

    # ✅ CHECK EMAIL DUPLICATE
    if users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already exists")

    # ✅ CHECK ROLL NUMBER DUPLICATE
    if users.find_one({"rollNumber": data.rollNumber}):
        raise HTTPException(status_code=400, detail="Roll number already exists")

    # ✅ VALIDATE ROLE
    valid_roles = ["student", "cdc_member"]
    if data.role not in valid_roles:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of: {', '.join(valid_roles)}")

    # ✅ INSERT USER
    users.insert_one({
        "firstName": data.firstName,
        "lastName": data.lastName,
        "email": data.email,
        "phone": data.phone,
        "rollNumber": data.rollNumber,
        "branch": data.branch,
        "year": data.year,
        "cgpa": data.cgpa,
        "password": hash_password(data.password),
        "role": data.role,
        "createdAt": datetime.utcnow()
    })

    # ✅ INSERT PROFILE WITH ESSENTIAL FIELDS
    # Note: Student must complete their profile to appear in eligible lists
    profiles.insert_one({
        "email": data.email,
        "firstName": data.firstName,
        "lastName": data.lastName,
        "rollno": data.rollNumber,  # Using 'rollno' to match seed data format
        "rollNumber": data.rollNumber,  # Keep both for compatibility
        "branch": data.branch,
        "year": data.year,  # Save from signup
        "currentYear": data.year,  # Save from signup
        "cgpa": data.cgpa,  # Save from signup
        "backlogs": 0,
        "activeBacklogs": 0,
        "tenthMarks": None,
        "twelfthMarks": None,
        "phone": data.phone,
        "skills": [],
        "projects": [],
        "experience": [],
        "certifications": [],
        "education": {},
        "socialLinks": {},
        "resumeUrl": None,
        "profilePhoto": None,
        "placementStatus": "Active",
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    })

    return {
        "success": True,
        "message": "Account created successfully. Please complete your profile to appear in placement drives."
    }


# ------------------------
# LOGIN
# ------------------------
# RATE LIMIT: 10 login attempts per minute to prevent brute force attacks
@router.post("/login", response_model=TokenSchema)
@limiter.limit("10/minute")
def login(request: Request, data: LoginSchema):
    if ONBOARDING_AUTH_POLICY.get("studentRequireOAuthOnly"):
        raise HTTPException(
            status_code=403,
            detail="Student login must use Microsoft OAuth. Password login is disabled.",
        )

    user = users.find_one({"email": data.email})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({
        "email": user["email"],
        "rollNumber": user["rollNumber"],
        "role": user["role"]
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "email": user["email"],
            "firstName": user.get("firstName"),
            "lastName": user.get("lastName"),
            "role": user["role"],
            "rollNumber": user.get("rollNumber")
        }
    }


@router.get("/onboarding/status")
def onboarding_status(current=Depends(get_current_user)):
    """Return onboarding status and any recent rejection info for the current user.

    This endpoint intentionally uses `get_current_user` (not `student_auth`) so students
    pending counselor approval can still view their status and rejection reason.
    """
    email = current.get("email")
    if not email:
        return {"onboardingStatus": None}

    user_doc = users.find_one({"email": email}, {"password": 0})
    if not user_doc:
        return {"onboardingStatus": None}

    return {
        "onboardingStatus": user_doc.get("onboardingStatus"),
        "isOnboardingComplete": user_doc.get("isOnboardingComplete", False),
        "isActive": user_doc.get("isActive", False),
        "counselorId": user_doc.get("counselorId"),
        "counselorEmail": user_doc.get("counselorEmail"),
        "lastLoginRejection": user_doc.get("lastLoginRejection"),
        "lastPersonalDataRejection": user_doc.get("lastPersonalDataRejection"),
    }
