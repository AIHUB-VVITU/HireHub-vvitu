from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class AttachmentSchema(BaseModel):
    name: str
    url: str


class AnnouncementOut(BaseModel):
    id: str
    title: str
    content: str
    priority: str
    createdAt: datetime
    isRead: bool = False
    isSample: bool = False
    relatedDrive: Optional[str] = None
    attachments: List[AttachmentSchema] = []
