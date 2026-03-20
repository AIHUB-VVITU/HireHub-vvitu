"""
Counselor Authentication Routes
"""
from fastapi import APIRouter, HTTPException, status
from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt
from bson import ObjectId

from shared.core.database import users
from shared.core.config import settings
from modules.counselor.models.counselor import CounselorCreate, CounselorLogin, CounselorResponse, Token

router = APIRouter(prefix="/api/counselor/auth")

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days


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


@router.post("/signup", response_model=dict)
async def signup(counselor_data: CounselorCreate):
    """
    Register new counselor account
    Creates new counselor account (requires admin approval in production)
    """
    # Check if email already exists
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
        createdAt=counselor.get("createdAt", datetime.utcnow())
    )
