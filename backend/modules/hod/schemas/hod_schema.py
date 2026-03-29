from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal
from datetime import datetime


class HodSignup(BaseModel):
    """HOD signup schema"""
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)
    phone: Optional[str] = None
    department: str = Field(..., min_length=2)
    employeeId: Optional[str] = None
    role: Literal["hod"] = "hod"


class HodLogin(BaseModel):
    """HOD login schema"""
    email: EmailStr
    password: str


class StudentWithCounselor(BaseModel):
    """Student info with counselor details"""
    rollNumber: str
    firstName: str
    lastName: str
    email: str
    cgpa: Optional[float]
    placementStatus: str
    appliedDrives: int
    counselor: Optional[dict] = None  # {name, email, phone}
