from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional


class ConversationCreate(BaseModel):
    """Schema for creating a conversation"""
    title: str = Field(..., min_length=1, max_length=255)
    model_name: str = Field(..., description="Model name (e.g., gemini-3.0-pro)")
    temperature: float = Field(default=1.0, ge=0.0, le=2.0, description="Temperature (0.0-2.0)")
    top_p: float = Field(default=1.0, ge=0.0, le=1.0, description="Top P (0.0-1.0)")
    top_k: int = Field(default=40, ge=1, le=100, description="Top K (1-100)")
    system_prompt: Optional[str] = Field(default=None, description="System prompt for the model")
    enable_thinking: bool = Field(default=True, description="Enable thinking mode for the model")


class ConversationUpdate(BaseModel):
    """Schema for updating conversation parameters"""
    temperature: Optional[float] = Field(None, ge=0.0, le=2.0, description="Temperature (0.0-2.0)")
    top_p: Optional[float] = Field(None, ge=0.0, le=1.0, description="Top P (0.0-1.0)")
    top_k: Optional[int] = Field(None, ge=1, le=100, description="Top K (1-100)")
    system_prompt: Optional[str] = Field(None, description="System prompt for the model")
    enable_thinking: Optional[bool] = Field(None, description="Enable thinking mode for the model")


class ConversationResponse(BaseModel):
    """Schema for conversation response"""
    id: str
    title: str
    model_name: str
    temperature: float
    top_p: float
    top_k: int
    system_prompt: Optional[str] = None
    enable_thinking: bool = True
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversationListResponse(BaseModel):
    """Schema for conversation list response"""
    conversations: List[ConversationResponse]
    total: int
