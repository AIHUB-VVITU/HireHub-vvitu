from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class CDCMemberBase(BaseModel):
    """Base CDC Member model"""
    name: str = Field(..., min_length=1, max_length=200)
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


class CDCMemberResponse(CDCMemberBase):
    """Model for CDC member response (without password)"""
    id: str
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
