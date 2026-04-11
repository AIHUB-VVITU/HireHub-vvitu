from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class DashboardStats(BaseModel):
    """Dashboard statistics model"""
    totalNotifications: int = 0
    activeNotifications: int = 0
    closedNotifications: int = 0
    draftNotifications: int = 0
    approvedNotifications: int = 0
    rejectedNotifications: int = 0
    totalApplications: int = 0
    pendingApplications: int = 0
    shortlistedApplications: int = 0
    selectedApplications: int = 0


class NotificationSummary(BaseModel):
    """Summary model for recent notifications"""
    id: str
    company: str
    jobRole: str
    location: Optional[str]
    salaryRange: Optional[str]
    status: str
    applicants: int
    applicationDeadline: datetime
    postedDate: datetime


class DeadlineItem(BaseModel):
    """Deadline item for upcoming deadlines"""
    id: str
    company: str
    jobRole: str
    applicationDeadline: datetime
    status: str
    applicants: int
    daysRemaining: int


class ActivityItem(BaseModel):
    """Activity timeline item"""
    id: str
    type: str  # "notification_created", "application_received", "status_changed"
    title: str
    description: str
    timestamp: datetime
    jobRole: Optional[str] = None
    company: Optional[str] = None
    notificationId: Optional[str] = None
    metadata: Optional[dict] = None


class ApplicationSummary(BaseModel):
    """Summary of recent application"""
    id: str
    studentName: str
    rollNo: str
    jobRole: str
    company: str
    status: str
    appliedDate: Optional[datetime] = None
