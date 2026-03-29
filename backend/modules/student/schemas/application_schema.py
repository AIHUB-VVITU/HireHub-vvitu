from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ----------------------------------------
# NEXT STEP (Interview / Test / HR Round)
# ----------------------------------------
class NextStepSchema(BaseModel):
    title: str
    date: Optional[datetime] = None
    time: Optional[str] = None
    venue: Optional[str] = None


# ----------------------------------------
# APPLICATION RESPONSE (USED EVERYWHERE)
# ----------------------------------------
class ApplicationOut(BaseModel):
    id: str                     # frontend uses id OR _id
    driveId: str

    company: str
    position: str               # frontend uses "position"
    package: float              # LPA

    status: str                 # Applied | Shortlisted | Interview Scheduled | Selected | Rejected | Withdrawn
    appliedDate: datetime

    nextStep: Optional[NextStepSchema] = None
    isSample: Optional[bool] = False


# ----------------------------------------
# APPLICATION STATS (MY APPLICATIONS PAGE)
# ----------------------------------------
class ApplicationStatsOut(BaseModel):
    total: int
    applied: int
    shortlisted: int
    interview: int
    selected: int
    rejected: int
