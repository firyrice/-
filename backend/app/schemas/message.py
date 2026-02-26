from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional
from app.schemas.file import FileResponse


class MessageCreate(BaseModel):
    """Schema for creating a message"""
    content: str = Field(..., min_length=1)
    file_ids: Optional[List[str]] = Field(default=None, description="List of file IDs to attach")


class MessageResponse(BaseModel):
    """Schema for message response"""
    id: str
    conversation_id: str
    role: str
    content: str
    thinking_content: Optional[str] = None
    has_files: bool
    files: List[FileResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True


class MessageListResponse(BaseModel):
    """Schema for message list response"""
    messages: List[MessageResponse]
    total: int
