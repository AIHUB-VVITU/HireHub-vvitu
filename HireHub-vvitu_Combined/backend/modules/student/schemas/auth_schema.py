# schemas/auth_schema.py

from pydantic import BaseModel, EmailStr, Field
from typing import Literal

class SignupSchema(BaseModel):
    firstName: str = Field(..., min_length=2, max_length=50)
    lastName: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    phone: str = Field(..., min_length=10, max_length=15)
    rollNumber: str = Field(..., min_length=4, max_length=20)
    branch: str = Field(..., min_length=2, max_length=50)
    password: str = Field(..., min_length=8)
    role: Literal["student", "cdc_member"] = Field(default="student")


class LoginSchema(BaseModel):
    email: EmailStr
    password: str
    role: Literal["student", "cdc_member"] = Field(default="student")


class UserResponse(BaseModel):
    email: str
    firstName: str | None = None
    lastName: str | None = None
    role: str
    rollNumber: str | None = None


class TokenSchema(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
