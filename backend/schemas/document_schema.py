from pydantic import BaseModel
from datetime import datetime


class DocumentOut(BaseModel):
    id: str
    name: str
    documentType: str
    type: str
    size: int
    url: str
    verificationStatus: str
    uploadedAt: datetime
