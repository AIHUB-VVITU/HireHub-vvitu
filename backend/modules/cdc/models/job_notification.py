from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Literal, Union, Dict, Any
from datetime import datetime


class EligibilityCriteria(BaseModel):
    """Structured eligibility criteria for job notifications"""
    branches: Optional[List[str]] = []           # Eligible branches like ["CSE", "ECE", "IT"]
    minCgpa: Optional[float] = None              # Minimum CGPA required
    maxCgpa: Optional[float] = None              # Maximum CGPA (if any cap)
    allowedYears: Optional[List[int]] = []       # Eligible years like [3, 4]
    maxBacklogs: Optional[int] = None            # Maximum active backlogs allowed
    genderEligibility: Optional[List[str]] = []  # List of allowed genders: ["Male","Female","Transgender","Other"], empty means all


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
    # Accept both legacy values and new hyphenated values; normalized on save
    driveCategory: Optional[Literal["On Campus", "Off Campus", "On-Campus", "Off-Campus"]] = None
    jobType: str = "Full-time"
    requiredSkills: List[str] = []
    benefits: List[str] = []
    eligibilityCriteria: Optional[Union[EligibilityCriteria, Dict[str, Any]]] = None
    requiredDocuments: Optional[Union[str, List[str]]] = None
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
    status: Literal["Active", "Closed", "Draft", "Pending Approval", "Rejected"] = "Active"
    pendingAction: Optional[Literal["update", "close"]] = None
    
    @field_validator('applicationDeadline')
    @classmethod
    def deadline_must_be_valid(cls, v):
        if v < datetime.now():
            # Allow past dates for editing existing notifications
            pass
        return v


class JobNotificationCreate(BaseModel):
    """Model for creating job notification (cdcMember populated from auth)"""
    company: str = Field(..., min_length=1, max_length=200)
    jobRole: str = Field(..., min_length=1, max_length=200)
    jobDescription: str = Field(..., min_length=10)
    # Frontend may send `driveType` with hyphenated values; accept both and normalize
    driveCategory: Optional[Literal["On Campus", "Off Campus", "On-Campus", "Off-Campus"]] = None
    driveType: Optional[Literal["On-Campus", "Off-Campus"]] = None
    jobType: str = "Full-time"
    requiredSkills: List[str] = []
    benefits: List[str] = []
    eligibilityCriteria: Optional[Union[EligibilityCriteria, Dict[str, Any]]] = None
    requiredDocuments: Optional[Union[str, List[str]]] = None  # Accept both string and array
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
    status: Literal["Active", "Closed", "Draft", "Pending Approval", "Rejected"] = "Active"
    pendingAction: Optional[Literal["update", "close"]] = None
    
    # These fields are sent by frontend but not used (optional to accept and ignore)
    cdcMember: Optional[str] = None  # We override this with authenticated user
    dateCreated: Optional[str] = None  # We use server time
    
    class Config:
        extra = "ignore"  # Ignore any extra fields not defined
    
    @field_validator('applicationDeadline', mode='before')
    @classmethod
    def parse_deadline(cls, v):
        # Handle empty string or None
        if not v or v == '':
            return None
        # Handle date string from frontend (YYYY-MM-DD)
        if isinstance(v, str):
            # Remove timezone info if present
            v = v.replace('Z', '').replace('+00:00', '')
            # Try to parse as datetime
            try:
                return datetime.fromisoformat(v)
            except:
                # If it's just a date (YYYY-MM-DD), add time
                from datetime import date as date_type
                try:
                    # Parse as date and add end of day time (23:59:59)
                    date_obj = date_type.fromisoformat(v)
                    return datetime.combine(date_obj, datetime.max.time())
                except:
                    raise ValueError(f"Invalid date format: {v}")
        return v
    
    @field_validator('applicationDeadline')
    @classmethod
    def deadline_must_be_valid(cls, v):
        if v is None:
            return v
        if v < datetime.now():
            # Allow past dates for editing existing notifications
            pass
        return v
    
    @field_validator('eligibilityCriteria', mode='before')
    @classmethod
    def parse_eligibility_criteria(cls, v):
        """Handle backward compatibility with string eligibilityCriteria"""
        if v is None:
            return None
        if isinstance(v, str):
            # Legacy string data - treat as no specific criteria (all eligible)
            print(f"[INFO] Converting legacy string eligibilityCriteria to None")
            return None
        if isinstance(v, dict):
            # Already a dict, return as-is for Pydantic to validate
            return v
        return v
    
    @field_validator('requiredDocuments', mode='before')
    @classmethod
    def parse_required_documents(cls, v):
        """Convert array to comma-separated string"""
        if v is None:
            return None
        if isinstance(v, list):
            return ', '.join(v) if v else None
        return v

    @field_validator('driveCategory', mode='before')
    @classmethod
    def normalize_drive_category(cls, v, values):
        # If frontend provided driveType, prefer that
        if not v and 'driveType' in values and values.get('driveType'):
            v = values.get('driveType')
        # Normalize hyphenated to space-separated legacy values if needed
        if v == 'On-Campus':
            return 'On Campus'
        if v == 'Off-Campus':
            return 'Off Campus'
        return v


class JobNotificationUpdate(BaseModel):
    """Model for updating job notification (all fields optional)"""
    company: Optional[str] = None
    jobRole: Optional[str] = None
    jobDescription: Optional[str] = None
    driveCategory: Optional[Literal["On Campus", "Off Campus"]] = None
    jobType: Optional[str] = None
    requiredSkills: Optional[List[str]] = None
    benefits: Optional[List[str]] = None
    eligibilityCriteria: Optional[Union[EligibilityCriteria, Dict[str, Any]]] = None
    requiredDocuments: Optional[Union[str, List[str]]] = None  # Accept both string and array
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
    status: Optional[Literal["Active", "Closed", "Draft", "Pending Approval", "Rejected"]] = None
    pendingAction: Optional[Literal["update", "close"]] = None
    
    class Config:
        extra = "ignore"  # Ignore extra fields like dateCreated
    
    @field_validator('applicationDeadline', mode='before')
    @classmethod
    def parse_deadline(cls, v):
        if not v or v == '':
            return None
        if isinstance(v, str):
            v = v.replace('Z', '').replace('+00:00', '')
            try:
                return datetime.fromisoformat(v)
            except:
                from datetime import date as date_type
                try:
                    date_obj = date_type.fromisoformat(v)
                    return datetime.combine(date_obj, datetime.max.time())
                except:
                    return None
        return v
    
    @field_validator('eligibilityCriteria', mode='before')
    @classmethod
    def parse_eligibility_criteria(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            return None
        if isinstance(v, dict):
            return v
        return v
    
    @field_validator('requiredDocuments', mode='before')
    @classmethod
    def parse_required_documents(cls, v):
        """Convert array to comma-separated string"""
        if v is None:
            return None
        if isinstance(v, list):
            return ', '.join(v) if v else None
        return v


class JobNotificationResponse(BaseModel):
    """Model for job notification response"""
    id: str
    company: str
    jobRole: str
    jobDescription: str
    driveCategory: Optional[str] = None
    jobType: str = "Full-time"
    requiredSkills: List[str] = []
    benefits: List[str] = []
    eligibilityCriteria: Optional[Union[EligibilityCriteria, Dict[str, Any]]] = None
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
    status: Literal["Active", "Closed", "Draft", "Pending Approval", "Rejected"] = "Active"
    pendingAction: Optional[Literal["update", "close"]] = None
    applicants: Union[int, List[str]] = 0  # Can be count (int) or list of IDs
    postedDate: Optional[datetime] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None
    updates: List[UpdateItem] = []
    
    # Approval fields
    approvedBy: Optional[str] = None
    approvedAt: Optional[datetime] = None
    rejectionReason: Optional[str] = None
    rejectedBy: Optional[str] = None
    rejectedAt: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        extra = "ignore"  # Ignore extra fields like driveCode, requirements, etc.


class PostUpdateRequest(BaseModel):
    """Model for posting an update/announcement"""
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    type: Literal["announcement", "deadline_change", "status_change", "result"] = "announcement"


class SendNotificationRequest(BaseModel):
    """Model for sending email notification to students"""
    subject: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1)
    recipientType: Literal["all", "eligible", "applied"] = "all"
