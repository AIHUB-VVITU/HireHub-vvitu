from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# ========================
# AUTHENTICATION SCHEMAS
# ========================

class CounselorLogin(BaseModel):
    """Login credentials for Counselor"""
    email: EmailStr
    password: str


class CounselorCreate(BaseModel):
    """Registration schema for Counselor"""
    firstName: str = Field(..., min_length=2, max_length=50)
    lastName: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8)
    phone: Optional[str] = None
    department: Optional[str] = None  # Department (e.g., Computer Science, Mechanical)
    specialization: Optional[str] = None  # Career Counseling, Academic Counseling, etc.
    employeeId: Optional[str] = None


class CounselorResponse(BaseModel):
    """Counselor profile response"""
    id: str
    firstName: str
    lastName: str
    name: str  # Full name for display
    email: str
    role: str = "counselor"
    phone: Optional[str] = None
    department: Optional[str] = None
    specialization: Optional[str] = None
    employeeId: Optional[str] = None
    assignedStudentsCount: int = 0
    createdAt: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """JWT Token response"""
    access_token: str
    token_type: str = "bearer"
    user: CounselorResponse


class CounselorOnboardingForm(BaseModel):
    """Post-OAuth onboarding verification form for counselors."""
    name: Optional[str] = None
    profilePicture: Optional[str] = None
    passkey: str = Field(..., min_length=4)
    title: str = Field(..., min_length=2, max_length=100)
    branch: str = Field(..., min_length=2, max_length=50)
    designation: str = Field(..., min_length=2, max_length=100)
    collegeEmail: EmailStr
    phone: str = Field(..., min_length=10, max_length=15)


class CounselorOnboardingStatusResponse(BaseModel):
    """Counselor onboarding status summary."""
    onboardingStatus: str
    isOnboardingComplete: bool
    isActive: bool
    role: str = "counselor"
    email: str
    name: Optional[str] = None
    branch: Optional[str] = None
    title: Optional[str] = None
    designation: Optional[str] = None
    collegeEmail: Optional[str] = None
    phone: Optional[str] = None
    profilePicture: Optional[str] = None


# ========================
# DASHBOARD SCHEMAS
# ========================

class CounselorDashboardStats(BaseModel):
    """Dashboard statistics for counselor"""
    assignedStudents: int
    placedStudents: int
    activeApplications: int
    avgPlacementRate: float


# ========================
# STUDENT SCHEMAS
# ========================

class AssignedStudentResponse(BaseModel):
    """Assigned student details"""
    id: str
    rollNumber: str
    firstName: str
    lastName: str
    email: str
    phone: Optional[str] = None
    branch: str
    batch: str
    cgpa: Optional[float] = None
    placementStatus: str
    appliedDrives: int
    completedSessions: int
    upcomingSessions: int
