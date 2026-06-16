from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class CDCMemberBase(BaseModel):
    """Base CDC Member model"""
    firstName: str = Field(..., min_length=2, max_length=50)
    lastName: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    department: Optional[str] = None
    designation: Optional[str] = None
    phone: Optional[str] = None


class CDCMemberCreate(CDCMemberBase):
    """Model for creating CDC member"""
    password: str = Field(..., min_length=6)


class CDCMemberLogin(BaseModel):
    """Model for login request"""
    email: EmailStr
    password: str


class CDCMemberResponse(BaseModel):
    """Model for CDC member response (without password)"""
    id: str
    firstName: str
    lastName: str
    name: Optional[str] = None  # Computed full name
    email: EmailStr
    role: str = "cdc_member"
    department: Optional[str] = None
    designation: Optional[str] = None
    phone: Optional[str] = None
    profilePicture: Optional[str] = None
    onboardingStatus: Optional[str] = None
    isOnboardingComplete: Optional[bool] = None
    isActive: Optional[bool] = None
    createdAt: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    """JWT Token response"""
    access_token: str
    token_type: str = "bearer"
    user: CDCMemberResponse


class TokenData(BaseModel):
    """Data stored in JWT token"""
    email: Optional[str] = None
    user_id: Optional[str] = None
