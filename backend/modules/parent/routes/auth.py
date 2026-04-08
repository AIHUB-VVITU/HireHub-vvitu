"""
Parent Authentication Routes
"""
from fastapi import APIRouter, HTTPException, status
from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt
from bson import ObjectId
from pydantic import BaseModel, EmailStr

from shared.core.database import users
from shared.core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(prefix="/api/parent/auth")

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


class ParentSignupSchema(BaseModel):
    firstName: str
    lastName: str
    email: EmailStr
    phone: str
    password: str
    childEmail: EmailStr  # Email of the child (student)


class ParentLoginSchema(BaseModel):
    email: EmailStr
    password: str


@router.post("/signup")
async def parent_signup(data: ParentSignupSchema):
    """
    Register a new parent account
    - Link to child's student account via email
    - Create parent user with 'parent' role
    """
    parent_email = str(data.email).strip().lower()
    child_email = str(data.childEmail).strip().lower()

    # Check if parent already exists
    existing_parent = users.find_one({"email": parent_email})
    if existing_parent:
        raise HTTPException(400, "Email already registered")
    
    # Verify that child exists and is a student
    child_user = users.find_one({"email": child_email, "role": "student"})
    if not child_user:
        raise HTTPException(404, "Student not found with provided email")
    
    # Create parent user
    parent_user = {
        "firstName": data.firstName,
        "lastName": data.lastName,
        "email": parent_email,
        "phone": data.phone,
        "password": hash_password(data.password),
        "role": "parent",
        "childEmail": child_email,  # Link to child
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = users.insert_one(parent_user)
    
    # Create access token
    token = create_access_token({
        "sub": str(result.inserted_id),
        "email": parent_email,
        "role": "parent",
        "childEmail": child_email
    })
    
    return {
        "success": True,
        "message": "Parent account created successfully",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "email": parent_email,
            "firstName": data.firstName,
            "lastName": data.lastName,
            "role": "parent",
            "childEmail": child_email
        }
    }


@router.post("/login")
async def parent_login(data: ParentLoginSchema):
    """
    Parent login
    - Authenticate parent credentials
    - Return JWT token with child information
    """
    parent_email = str(data.email).strip().lower()

    # Find parent user
    parent_user = users.find_one({"email": parent_email, "role": "parent"})
    if not parent_user:
        raise HTTPException(401, "Invalid credentials")
    
    # Verify password
    if not verify_password(data.password, parent_user.get("password")):
        raise HTTPException(401, "Invalid credentials")
    
    # Create access token
    token = create_access_token({
        "sub": str(parent_user["_id"]),
        "email": parent_email,
        "role": "parent",
        "childEmail": str(parent_user.get("childEmail") or "").strip().lower()
    })
    
    return {
        "success": True,
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "email": parent_email,
            "firstName": parent_user.get("firstName"),
            "lastName": parent_user.get("lastName"),
            "role": "parent",
            "childEmail": parent_user.get("childEmail")
        }
    }
