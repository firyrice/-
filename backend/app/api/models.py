from fastapi import APIRouter
from typing import List
from app.config import settings

router = APIRouter()


@router.get("", response_model=List[str])
async def get_models():
    """Get list of available models"""
    return settings.AVAILABLE_MODELS
