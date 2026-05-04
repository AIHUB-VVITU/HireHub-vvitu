from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

class Message(BaseModel):
    """Individual message in a query chat"""
    message_id: str = Field(default_factory=lambda: str(ObjectId()))
    sender_id: str  # Email or ID of sender
    sender_role: str # "student" or "cdc_member"
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    attachments: Optional[List[str]] = []

class QueryBase(BaseModel):
    """Base fields for a drive query interaction"""
    drive_id: str
    student_id: str # student email or ID
    coordinator_id: str # cdc_member email or ID
    subject: Optional[str] = None
    status: str = "pending" # "pending", "resolved"
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class QueryCreate(BaseModel):
    """Model for creating a new query/chat session"""
    drive_id: str
    initial_message: str

class QueryResponse(QueryBase):
    """Response model for a query overview"""
    id: str
    last_message: Optional[Message] = None
    student_name: Optional[str] = None
    drive_title: Optional[str] = None

class QueryChatResponse(QueryResponse):
    """Full chat history response"""
    messages: List[Message] = []

class MessageCreate(BaseModel):
    """Model for adding a new message to a chat"""
    content: str
    attachments: Optional[List[str]] = []
