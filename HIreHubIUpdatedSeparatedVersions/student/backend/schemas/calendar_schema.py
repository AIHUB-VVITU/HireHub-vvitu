from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class OnlineMeetingSchema(BaseModel):
    provider: str
    joinUrl: str
    meetingCode: Optional[str] = None
    password: Optional[str] = None


class AttendeeSchema(BaseModel):
    id: str
    name: str
    response: str  # accepted | declined | tentative | none


class CalendarEventOut(BaseModel):
    id: str
    title: str
    type: str

    startTime: datetime
    endTime: datetime

    date: str
    time: Optional[str]

    location: Optional[str] = None
    company: Optional[str] = None
    description: Optional[str] = None

    onlineMeeting: Optional[OnlineMeetingSchema] = None
    attendees: List[AttendeeSchema] = []
