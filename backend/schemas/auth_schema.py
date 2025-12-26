# schemas/auth_schema.py

from pydantic import BaseModel, EmailStr

class SignupSchema(BaseModel):
    firstName: str
    lastName: str
    email: EmailStr
    phone: str
    rollNumber: str
    branch: str
    password: str


class LoginSchema(BaseModel):
    email: EmailStr
    password: str


class TokenSchema(BaseModel):
    access_token: str
    token_type: str
