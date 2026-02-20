from pydantic import BaseModel
from typing import Optional, Literal
from datetime import datetime


class ApplicationBase(BaseModel):
    """Base application model"""
    notificationId: str
    studentId: str
    studentName: str
    rollNo: str
    email: str
    phone: Optional[str] = None
    cgpa: Optional[float] = None
    branch: Optional[str] = None
    status: Literal["pending", "shortlisted", "selected", "rejected"] = "pending"
    currentRound: Optional[str] = None


class ApplicationCreate(ApplicationBase):
    """Model for creating application"""
    pass


class ApplicationResponse(ApplicationBase):
    """Model for application response"""
    id: str
    appliedDate: datetime
    createdAt: datetime
    updatedAt: datetime
    
    class Config:
        from_attributes = True
