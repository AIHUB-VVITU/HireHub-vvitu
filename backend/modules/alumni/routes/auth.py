"""
Alumni Authentication Routes
Handles signup and login for Alumni
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from shared.core.database import users
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from bson import ObjectId
from shared.core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

router = APIRouter()


class AlumniSignupSchema(BaseModel):
    firstName: str
    lastName: str
    email: EmailStr
    phone: str
    password: str
    graduationYear: int
    branch: str
    company: str = ""  # Current company (optional)
    position: str = ""  # Current position (optional)


class AlumniLoginSchema(BaseModel):
    email: EmailStr
    password: str


def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    """Create JWT token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


@router.post("/auth/signup")
async def alumni_signup(data: AlumniSignupSchema):
    """
    Alumni Signup
    Creates new alumni user account
    """
    # Check if email already exists
    existing_user = users.find_one({"email": data.email})
    if existing_user:
        raise HTTPException(400, "Email already registered")
    
    # Create alumni user
    alumni_user = {
        "firstName": data.firstName,
        "lastName": data.lastName,
        "email": data.email,
        "phone": data.phone,
        "password": hash_password(data.password),
        "role": "alumni",
        "graduationYear": data.graduationYear,
        "branch": data.branch,
        "company": data.company,
        "position": data.position,
        "isVerified": False,  # Alumni need verification
        "status": "active",
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = users.insert_one(alumni_user)
    
    # Create JWT token
    token = create_access_token({
        "sub": str(result.inserted_id),
        "email": data.email,
        "role": "alumni"
    })
    
    return {
        "success": True,
        "message": "Alumni account created successfully. Verification pending.",
        "access_token": token,
        "user": {
            "id": str(result.inserted_id),
            "firstName": data.firstName,
            "lastName": data.lastName,
            "email": data.email,
            "role": "alumni",
            "isVerified": False
        }
    }


@router.post("/auth/login")
async def alumni_login(data: AlumniLoginSchema):
    """
    Alumni Login
    Authenticates alumni user
    """
    # Find alumni user
    user = users.find_one({"email": data.email, "role": "alumni"})
    
    if not user:
        raise HTTPException(401, "Invalid email or password")
    
    # Verify password
    if not verify_password(data.password, user["password"]):
        raise HTTPException(401, "Invalid email or password")
    
    # Create JWT token
    token = create_access_token({
        "sub": str(user["_id"]),
        "email": user["email"],
        "role": "alumni"
    })
    
    return {
        "success": True,
        "message": "Login successful",
        "access_token": token,
        "user": {
            "id": str(user["_id"]),
            "firstName": user.get("firstName", ""),
            "lastName": user.get("lastName", ""),
            "email": user["email"],
            "role": "alumni",
            "isVerified": user.get("isVerified", False)
        }
    }
