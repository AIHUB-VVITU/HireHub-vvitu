
"""
CDC Member Authentication Schemas
Dedicated schemas for CDC member authentication and authorization
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Literal, Optional
from datetime import datetime


class CDCSignupSchema(BaseModel):
    """Schema for CDC member registration"""
    firstName: str = Field(..., min_length=2, max_length=50)
    lastName: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    phone: str = Field(..., min_length=10, max_length=15)
    department: Optional[str] = Field(None, max_length=100)
    designation: Optional[str] = Field(None, max_length=100)
    password: str = Field(..., min_length=8)
    role: Literal["cdc_member"] = Field(default="cdc_member")  # Fixed role for CDC members


class CDCLoginSchema(BaseModel):
    """Schema for CDC member login"""
    email: EmailStr
    password: str
    role: Literal["cdc_member"] = Field(default="cdc_member")  # Fixed role for CDC members


class CDCMemberResponse(BaseModel):
    """Response schema for CDC member data"""
    id: str
    name: str
    email: str
    department: Optional[str] = None
    designation: Optional[str] = None
    phone: Optional[str] = None
    createdAt: datetime


class CDCTokenSchema(BaseModel):
    """Schema for CDC authentication token response"""
    access_token: str
    token_type: str
    user: CDCMemberResponse


class CDCPasswordChangeSchema(BaseModel):
    """Schema for CDC member password change"""
    currentPassword: str
    newPassword: str = Field(..., min_length=8)


class CDCProfileUpdateSchema(BaseModel):
    """Schema for CDC member profile updates"""
    firstName: Optional[str] = Field(None, min_length=2, max_length=50)
    lastName: Optional[str] = Field(None, min_length=2, max_length=50)
    phone: Optional[str] = Field(None, min_length=10, max_length=15)
    department: Optional[str] = Field(None, max_length=100)
    designation: Optional[str] = Field(None, max_length=100)

