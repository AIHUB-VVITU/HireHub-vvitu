"""
Alumni Authentication Routes
Handles signup and login for Alumni
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from shared.core.database import users
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from bson import ObjectId
from typing import Optional
from shared.core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from shared.middleware.auth import require_alumni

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


class AlumniProfileUpdateSchema(BaseModel):
    firstName: str
    lastName: str
    phone: str = ""
    graduationYear: Optional[int] = None
    branch: str = ""
    company: str = ""
    position: str = ""
    profilePhoto: str = ""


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


@router.get('/profile')
async def get_alumni_profile(current_user: dict = Depends(require_alumni)):
    """Get current alumni profile details."""
    user_doc = None

    try:
        if current_user.get('sub'):
            user_doc = users.find_one({'_id': ObjectId(current_user.get('sub')), 'role': 'alumni'})
    except Exception:
        user_doc = None

    if not user_doc and current_user.get('email'):
        user_doc = users.find_one({'email': current_user.get('email'), 'role': 'alumni'})

    if not user_doc:
        raise HTTPException(404, 'Alumni profile not found')

    return {
        'success': True,
        'profile': {
            'id': str(user_doc.get('_id')),
            'firstName': user_doc.get('firstName', ''),
            'lastName': user_doc.get('lastName', ''),
            'email': user_doc.get('email', ''),
            'phone': user_doc.get('phone', ''),
            'graduationYear': user_doc.get('graduationYear'),
            'branch': user_doc.get('branch', ''),
            'company': user_doc.get('company', ''),
            'position': user_doc.get('position', ''),
            'profilePhoto': user_doc.get('profilePhoto', ''),
            'isVerified': user_doc.get('isVerified', False),
            'role': user_doc.get('role', 'alumni')
        }
    }


@router.put('/profile')
async def update_alumni_profile(data: AlumniProfileUpdateSchema, current_user: dict = Depends(require_alumni)):
    """Update current alumni profile details."""
    query = {'email': current_user.get('email'), 'role': 'alumni'}
    if current_user.get('sub'):
        try:
            query = {'_id': ObjectId(current_user.get('sub')), 'role': 'alumni'}
        except Exception:
            query = {'email': current_user.get('email'), 'role': 'alumni'}

    user_doc = users.find_one(query)
    if not user_doc:
        raise HTTPException(404, 'Alumni profile not found')

    update_doc = {
        'firstName': data.firstName.strip(),
        'lastName': data.lastName.strip(),
        'phone': data.phone.strip(),
        'graduationYear': data.graduationYear,
        'branch': data.branch.strip(),
        'company': data.company.strip(),
        'position': data.position.strip(),
        'profilePhoto': data.profilePhoto,
        'updatedAt': datetime.utcnow()
    }

    users.update_one({'_id': user_doc['_id']}, {'$set': update_doc})

    return {
        'success': True,
        'message': 'Profile updated successfully',
        'profile': {
            'id': str(user_doc.get('_id')),
            'firstName': update_doc['firstName'],
            'lastName': update_doc['lastName'],
            'email': user_doc.get('email', ''),
            'phone': update_doc['phone'],
            'graduationYear': update_doc['graduationYear'],
            'branch': update_doc['branch'],
            'company': update_doc['company'],
            'position': update_doc['position'],
            'profilePhoto': update_doc['profilePhoto'],
            'isVerified': user_doc.get('isVerified', False),
            'role': user_doc.get('role', 'alumni')
        }
    }
