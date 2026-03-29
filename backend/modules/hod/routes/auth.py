"""
HOD Authentication Routes
"""
from fastapi import APIRouter, HTTPException, status
from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt
from bson import ObjectId

from shared.core.database import users
from shared.core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from modules.hod.models.hod import HodCreate, HodLogin, HodResponse, Token

router = APIRouter(prefix="/api/hod/auth")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """Hash password"""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password"""
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


@router.post("/signup", response_model=dict)
async def signup(hod_data: HodCreate):
    """
    HOD Signup
    Creates new HOD account (requires admin approval in production)
    """
    # Check if email already exists
    existing_user = users.find_one({"email": hod_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create HOD user
    full_name = f"{hod_data.firstName} {hod_data.lastName}"
    hod_dict = {
        "firstName": hod_data.firstName,
        "lastName": hod_data.lastName,
        "name": full_name,
        "email": hod_data.email,
        "password": hash_password(hod_data.password),
        "role": "hod",
        "department": hod_data.branch,  # branch field maps to department
        "phone": hod_data.phone,
        "employeeId": hod_data.rollNumber,  # rollNumber field maps to employeeId
        "isActive": True,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = users.insert_one(hod_dict)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create HOD account"
        )
    
    return {
        "success": True,
        "message": "HOD account created successfully",
        "hodId": str(result.inserted_id)
    }


@router.post("/login", response_model=Token)
async def login(credentials: HodLogin):
    """
    HOD Login
    Returns JWT token for authenticated HOD
    """
    # Find HOD by email
    hod = users.find_one({"email": credentials.email, "role": "hod"})
    
    if not hod:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # Verify password
    if not verify_password(credentials.password, hod["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # Check if active
    if not hod.get("isActive", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact administrator."
        )
    
    # Create access token
    token_data = {
        "sub": str(hod["_id"]),
        "email": hod["email"],
        "role": "hod",
        "department": hod.get("department")
    }
    access_token = create_access_token(token_data)
    
    # Prepare response
    full_name = f"{hod.get('firstName', '')} {hod.get('lastName', '')}".strip() or hod.get('name', '')
    hod_response = HodResponse(
        id=str(hod["_id"]),
        firstName=hod.get("firstName", ""),
        lastName=hod.get("lastName", ""),
        name=full_name,
        email=hod["email"],
        role="hod",
        department=hod["department"],
        phone=hod.get("phone"),
        employeeId=hod.get("employeeId"),
        createdAt=hod["createdAt"]
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=hod_response
    )


@router.get("/me", response_model=HodResponse)
async def get_current_hod(current_user: dict):
    """Get current HOD profile"""
    hod = users.find_one({"_id": ObjectId(current_user["sub"]), "role": "hod"})
    
    if not hod:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="HOD not found"
        )
    
    full_name = f"{hod.get('firstName', '')} {hod.get('lastName', '')}".strip() or hod.get('name', '')
    return HodResponse(
        id=str(hod["_id"]),
        firstName=hod.get("firstName", ""),
        lastName=hod.get("lastName", ""),
        name=full_name,
        email=hod["email"],
        role="hod",
        department=hod["department"],
        phone=hod.get("phone"),
        employeeId=hod.get("employeeId"),
        createdAt=hod["createdAt"]
    )
