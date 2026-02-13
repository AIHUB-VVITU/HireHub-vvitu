from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Literal
from datetime import datetime


class UpdateItem(BaseModel):
    """Announcement/Update item in notification"""
    id: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    postedBy: str
    type: Literal["announcement", "deadline_change", "status_change"] = "announcement"
    timestamp: datetime = Field(default_factory=datetime.now)


class JobNotificationBase(BaseModel):
    """Base fields for job notification"""
    company: str = Field(..., min_length=1, max_length=200)
    jobRole: str = Field(..., min_length=1, max_length=200)
    jobDescription: str = Field(..., min_length=10)
    jobType: str = "Full-time"
    requiredSkills: List[str] = []
    benefits: List[str] = []
    eligibilityCriteria: Optional[str] = None
    requiredDocuments: Optional[str] = None
    selectionProcess: Optional[str] = None
    salaryRange: Optional[str] = None
    applicationDeadline: datetime
    location: Optional[str] = None
    contactDetails: Optional[str] = None
    contactName: Optional[str] = None
    contactDesignation: Optional[str] = None
    contactEmail: Optional[str] = None
    contactPhone: Optional[str] = None
    contactOfficeHours: Optional[str] = None
    cdcMember: str
    status: Literal["Active", "Closed", "Draft"] = "Active"
    
    @field_validator('applicationDeadline')
    @classmethod
    def deadline_must_be_valid(cls, v):
        if v < datetime.now():
            # Allow past dates for editing existing notifications
            pass
        return v


class JobNotificationCreate(JobNotificationBase):
    """Model for creating job notification"""
    pass


class JobNotificationUpdate(BaseModel):
    """Model for updating job notification (all fields optional)"""
    company: Optional[str] = None
    jobRole: Optional[str] = None
    jobDescription: Optional[str] = None
    jobType: Optional[str] = None
    requiredSkills: Optional[List[str]] = None
    benefits: Optional[List[str]] = None
    eligibilityCriteria: Optional[str] = None
    requiredDocuments: Optional[str] = None
    selectionProcess: Optional[str] = None
    salaryRange: Optional[str] = None
    applicationDeadline: Optional[datetime] = None
    location: Optional[str] = None
    contactDetails: Optional[str] = None
    contactName: Optional[str] = None
    contactDesignation: Optional[str] = None
    contactEmail: Optional[str] = None
    contactPhone: Optional[str] = None
    contactOfficeHours: Optional[str] = None
    cdcMember: Optional[str] = None
    status: Optional[Literal["Active", "Closed", "Draft"]] = None


class JobNotificationResponse(JobNotificationBase):
    """Model for job notification response"""
    id: str
    cdcMemberId: Optional[str] = None
    applicants: int = 0
    postedDate: datetime
    createdAt: datetime
    updatedAt: datetime
    updates: List[UpdateItem] = []
    
    class Config:
        from_attributes = True


class PostUpdateRequest(BaseModel):
    """Model for posting an update/announcement"""
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    type: Literal["announcement", "deadline_change", "status_change"] = "announcement"


class SendNotificationRequest(BaseModel):
    """Model for sending email notification to students"""
    subject: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1)
    recipientType: Literal["all", "eligible", "applied"] = "all"
