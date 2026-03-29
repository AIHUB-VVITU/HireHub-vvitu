from pydantic import BaseModel, Field
from typing import Literal, Optional


class ApprovalRequest(BaseModel):
    """Model for approving or rejecting a drive concept"""
    action: Literal["approve", "reject"]
    reason: Optional[str] = Field(None, description="Required for rejection - reason for rejecting the drive")
    
    class Config:
        json_schema_extra = {
            "example": {
                "action": "approve"
            }
        }


class ApprovalResponse(BaseModel):
    """Model for approval action response"""
    success: bool
    message: str
    driveId: str
    newStatus: str
    approvedBy: Optional[str] = None
    rejectedBy: Optional[str] = None
