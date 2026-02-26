from pydantic import BaseModel
from datetime import datetime


class FileResponse(BaseModel):
    """Schema for file response"""
    id: str
    message_id: str
    file_type: str
    file_name: str
    file_path: str
    file_size: int
    mime_type: str
    created_at: datetime

    class Config:
        from_attributes = True
