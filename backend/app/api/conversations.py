from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import List
from app.database import get_db
from app.models import Conversation
from app.schemas import ConversationCreate, ConversationUpdate, ConversationResponse, ConversationListResponse

router = APIRouter()


@router.post("", response_model=ConversationResponse, status_code=201)
async def create_conversation(
    conversation: ConversationCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new conversation"""
    try:
        db_conversation = Conversation(
            title=conversation.title,
            model_name=conversation.model_name,
            temperature=conversation.temperature,
            top_p=conversation.top_p,
            top_k=conversation.top_k,
            system_prompt=conversation.system_prompt,
            enable_thinking=conversation.enable_thinking
        )
        db.add(db_conversation)
        await db.commit()
        await db.refresh(db_conversation)
        return db_conversation
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create conversation: {str(e)}")


@router.get("", response_model=ConversationListResponse)
async def get_conversations(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """Get list of conversations"""
    try:
        # Get conversations ordered by updated_at desc
        result = await db.execute(
            select(Conversation)
            .order_by(Conversation.updated_at.desc())
            .offset(skip)
            .limit(limit)
        )
        conversations = result.scalars().all()

        # Get total count
        count_result = await db.execute(select(Conversation))
        total = len(count_result.scalars().all())

        return ConversationListResponse(
            conversations=conversations,
            total=total
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get conversations: {str(e)}")


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific conversation"""
    try:
        result = await db.execute(
            select(Conversation).where(Conversation.id == conversation_id)
        )
        conversation = result.scalar_one_or_none()

        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")

        return conversation
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get conversation: {str(e)}")


@router.patch("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation_parameters(
    conversation_id: str,
    update_data: ConversationUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update conversation parameters"""
    try:
        result = await db.execute(
            select(Conversation).where(Conversation.id == conversation_id)
        )
        conversation = result.scalar_one_or_none()

        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")

        # Update only provided fields
        if update_data.temperature is not None:
            conversation.temperature = update_data.temperature
        if update_data.top_p is not None:
            conversation.top_p = update_data.top_p
        if update_data.top_k is not None:
            conversation.top_k = update_data.top_k
        if update_data.system_prompt is not None:
            conversation.system_prompt = update_data.system_prompt
        if update_data.enable_thinking is not None:
            conversation.enable_thinking = update_data.enable_thinking

        await db.commit()
        await db.refresh(conversation)
        return conversation
    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update conversation: {str(e)}")


@router.delete("/{conversation_id}", status_code=204)
async def delete_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Delete a conversation"""
    try:
        result = await db.execute(
            select(Conversation).where(Conversation.id == conversation_id)
        )
        conversation = result.scalar_one_or_none()

        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")

        await db.execute(
            delete(Conversation).where(Conversation.id == conversation_id)
        )
        await db.commit()

        return None
    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete conversation: {str(e)}")
