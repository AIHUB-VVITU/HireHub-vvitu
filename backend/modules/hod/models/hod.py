from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


# ========================
# AUTHENTICATION SCHEMAS
# ========================

class HodLogin(BaseModel):
    """Login credentials for HOD"""
    email: EmailStr
    password: str


class HodCreate(BaseModel):
    """Registration schema for HOD"""
    firstName: str = Field(..., min_length=2, max_length=50)
    lastName: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8)
    phone: Optional[str] = None
    branch: str = Field(..., min_length=2)  # CSE, ECE, MECH, etc. (department)
    rollNumber: Optional[str] = None  # Employee ID


class HodResponse(BaseModel):
    """HOD profile response"""
    id: str
    firstName: str
    lastName: str
    name: str  # Full name for display
    email: str
    role: str = "hod"
    department: str
    phone: Optional[str] = None
    employeeId: Optional[str] = None
    createdAt: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """JWT Token response"""
    access_token: str
    token_type: str = "bearer"
    user: HodResponse


# ========================
# DASHBOARD SCHEMAS
# ========================

class DepartmentStats(BaseModel):
    """Department-wise statistics"""
    department: str
    totalStudents: int
    placedStudents: int
    unplacedStudents: int
    averagePackage: float
    placementPercentage: float
    highestPackage: float
    lowestPackage: float


class AllDepartmentsComparison(BaseModel):
    """All departments comparison data"""
    departments: list[DepartmentStats]


class DashboardResponse(BaseModel):
    """HOD Dashboard response"""
    myDepartment: DepartmentStats
    allDepartments: list[DepartmentStats]
    upcomingDrives: int
