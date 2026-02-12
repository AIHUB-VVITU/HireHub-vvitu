from fastapi import APIRouter, Depends, HTTPException, status
from app.models.cdc_member import CDCMemberLogin, CDCMemberCreate, CDCMemberResponse, Token
from app.middleware.auth_middleware import (
    verify_password, 
    get_password_hash, 
    create_access_token,
    get_current_user
)
from app.database import get_db
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/cdc/auth", tags=["Authentication"])


@router.post("/login", response_model=Token)
async def login(credentials: CDCMemberLogin, db = Depends(get_db)):
    """
    Login endpoint for CDC members
    Returns JWT token and user information
    """
    # Find user by email
    user = await db.cdc_members.find_one({"email": credentials.email})
    
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token = create_access_token(data={"sub": str(user["_id"])})
    
    # Prepare user response
    user_response = CDCMemberResponse(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        department=user.get("department"),
        designation=user.get("designation"),
        phone=user.get("phone"),
        createdAt=user.get("createdAt", datetime.now())
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user_response
    )


@router.post("/register", response_model=CDCMemberResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: CDCMemberCreate, db = Depends(get_db)):
    """
    Register new CDC member (admin only - can be protected later)
    """
    # Check if email already exists
    existing_user = await db.cdc_members.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash password
    hashed_password = get_password_hash(user_data.password)
    
    # Create user document
    user_doc = {
        "name": user_data.name,
        "email": user_data.email,
        "hashed_password": hashed_password,
        "department": user_data.department,
        "designation": user_data.designation,
        "phone": user_data.phone,
        "createdAt": datetime.now(),
        "updatedAt": datetime.now()
    }
    
    # Insert into database
    result = await db.cdc_members.insert_one(user_doc)
    
    # Return created user
    return CDCMemberResponse(
        id=str(result.inserted_id),
        name=user_data.name,
        email=user_data.email,
        department=user_data.department,
        designation=user_data.designation,
        phone=user_data.phone,
        createdAt=user_doc["createdAt"]
    )


@router.get("/me", response_model=CDCMemberResponse)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """
    Get current authenticated user's information
    Protected route - requires valid JWT token
    """
    return CDCMemberResponse(
        id=str(current_user["_id"]),
        name=current_user["name"],
        email=current_user["email"],
        department=current_user.get("department"),
        designation=current_user.get("designation"),
        phone=current_user.get("phone"),
        createdAt=current_user.get("createdAt", datetime.now())
    )


@router.post("/refresh")
async def refresh_token(current_user: dict = Depends(get_current_user)):
    """
    Refresh JWT token
    Returns new token with extended expiry
    """
    access_token = create_access_token(data={"sub": str(current_user["_id"])})
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
