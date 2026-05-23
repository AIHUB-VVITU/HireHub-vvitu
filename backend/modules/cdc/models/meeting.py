from pydantic import BaseModel, Field
from typing import List, Literal, Optional


class MeetingBase(BaseModel):
    title: str = Field(..., min_length=1)
    date: Optional[str] = None
    time: Optional[str] = None
    platform: Optional[str] = None
    meetingLink: Optional[str] = None
    meetingId: Optional[str] = None
    passcode: Optional[str] = None
    instructions: Optional[str] = None
    importantNote: Optional[str] = None
    contact: Optional[str] = None
    eligibleBranches: List[str] = Field(default_factory=list)
    eligibleYears: List[str] = Field(default_factory=list)
    minimumCgpa: float = 0
    allowedBacklogs: int = -1
    visibilityScope: Literal["all", "eligible_only"] = "all"


class MeetingCreate(MeetingBase):
    pass


class MeetingUpdate(BaseModel):
    title: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    platform: Optional[str] = None
    meetingLink: Optional[str] = None
    meetingId: Optional[str] = None
    passcode: Optional[str] = None
    instructions: Optional[str] = None
    importantNote: Optional[str] = None
    contact: Optional[str] = None
    eligibleBranches: Optional[List[str]] = None
    eligibleYears: Optional[List[str]] = None
    minimumCgpa: Optional[float] = None
    allowedBacklogs: Optional[int] = None
    visibilityScope: Optional[Literal["all", "eligible_only"]] = None


class MeetingDecision(BaseModel):
    action: Literal["approve", "reject"]
    reason: Optional[str] = Field(None, description="Required when rejecting")
