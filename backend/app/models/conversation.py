from sqlalchemy import Column, String, DateTime, Float, Integer, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from app.database import Base


class Conversation(Base):
    """Conversation model"""
    __tablename__ = "conversations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    model_name = Column(String(50), nullable=False)

    # Model parameters
    temperature = Column(Float, default=1.0, nullable=False)
    top_p = Column(Float, default=1.0, nullable=False)
    top_k = Column(Integer, default=40, nullable=False)
    system_prompt = Column(Text, nullable=True)
    enable_thinking = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")
