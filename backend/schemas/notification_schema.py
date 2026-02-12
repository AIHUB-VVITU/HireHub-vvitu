from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class NotificationOut(BaseModel):
    id: str
    title: str
    message: str
    type: str  # info | success | warning | error
    isRead: bool
    createdAt: datetime
    relatedId: Optional[str] = None
