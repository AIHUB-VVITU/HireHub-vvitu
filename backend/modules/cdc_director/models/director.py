from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


# ========================
# AUTHENTICATION SCHEMAS
# ========================

class DirectorLogin(BaseModel):
    """Login credentials for CDC Director"""
    email: EmailStr
    password: str


class DirectorCreate(BaseModel):
    """Registration schema for CDC Director"""
    firstName: str = Field(..., min_length=2, max_length=50)
    lastName: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8)
    phone: Optional[str] = None
    department: str = Field(default="Career Development Cell")


class DirectorResponse(BaseModel):
    """Director profile response"""
    id: str
    name: str
    email: str
    role: str = "cdc_director"
    department: str
    phone: Optional[str] = None
    profilePicture: Optional[str] = None
    onboardingStatus: Optional[str] = None
    isOnboardingComplete: Optional[bool] = None
    isActive: Optional[bool] = None
    teamMembersCount: Optional[int] = None
    createdAt: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """JWT Token response"""
    access_token: str
    token_type: str = "bearer"
    user: DirectorResponse


# ========================
# DASHBOARD SCHEMAS
# ========================

class DashboardStats(BaseModel):
    """Overall statistics for director dashboard"""
    # Drive statistics
    totalNotifications: int = 0
    activeNotifications: int = 0
    closedNotifications: int = 0
    draftNotifications: int = 0
    
    # Application statistics
    totalApplications: int = 0
    pendingApplications: int = 0
    shortlistedApplications: int = 0
    selectedApplications: int = 0
    
    # Student statistics
    totalStudents: int = 0
    placedStudents: int = 0
    activeStudents: int = 0
    
    # Staff statistics
    totalStaff: int = 0
    activeStaff: int = 0
    
    # Placement rate
    placementRate: float = 0.0


class NotificationSummary(BaseModel):
    """Summary of a job notification"""
    id: str
    company: str
    jobRole: str
    location: str
    salaryRange: str
    status: str
    applicants: int
    applicationDeadline: Optional[str] = None
    postedDate: Optional[str] = None


class DeadlineItem(BaseModel):
    """Upcoming deadline item"""
    id: str
    title: str
    company: str
    deadline: str
    daysLeft: int
    priority: str  # high, medium, low


class ActivityItem(BaseModel):
    """Recent activity item"""
    id: str
    type: str  # application, notification, student, staff
    description: str
    timestamp: str
    user: Optional[str] = None


class ApplicationSummary(BaseModel):
    """Recent application summary"""
    id: str
    studentName: str
    company: str
    jobRole: str
    status: str
    appliedDate: str
    studentId: str
    driveId: str
