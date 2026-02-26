from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from sqlalchemy.orm import selectinload
from sse_starlette.sse import EventSourceResponse
from typing import List, Optional
import json
import asyncio
from datetime import datetime
from app.database import get_db
from app.models import Conversation, Message, File
from app.schemas import MessageCreate, MessageResponse, MessageListResponse
from app.services import LLMService, MultimodalService

router = APIRouter()
llm_service = LLMService()
multimodal_service = MultimodalService()


@router.get("/{conversation_id}/messages", response_model=MessageListResponse)
async def get_messages(
    conversation_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get all messages in a conversation"""
    try:
        # Verify conversation exists
        conv_result = await db.execute(
            select(Conversation).where(Conversation.id == conversation_id)
        )
        if not conv_result.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Conversation not found")

        # Get messages with files
        result = await db.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .options(selectinload(Message.files))
            .order_by(Message.created_at)
        )
        messages = result.scalars().all()

        return MessageListResponse(
            messages=messages,
            total=len(messages)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get messages: {str(e)}")


@router.get("/{conversation_id}/messages/stream")
async def send_message_stream(
    conversation_id: str,
    content: str = Query(..., description="Message content"),
    file_ids: Optional[List[str]] = Query(None, description="File IDs"),
    image_urls: Optional[List[str]] = Query(None, description="Image URLs (base64 data URLs or regular URLs)"),
    db: AsyncSession = Depends(get_db)
):
    """Send a message and stream the response using SSE"""

    async def event_generator():
        try:
            # Get conversation
            conv_result = await db.execute(
                select(Conversation).where(Conversation.id == conversation_id)
            )
            conversation = conv_result.scalar_one_or_none()
            if not conversation:
                yield {
                    "event": "error",
                    "data": json.dumps({"error": "Conversation not found"})
                }
                return

            # Get conversation history
            history_result = await db.execute(
                select(Message)
                .where(Message.conversation_id == conversation_id)
                .order_by(Message.created_at)
            )
            history = history_result.scalars().all()

            # Format conversation history
            formatted_history = []
            for msg in history:
                formatted_history.append({
                    "role": msg.role,
                    "content": msg.content
                })

            # Process files if any
            files_data = []
            has_files = False
            if file_ids:
                has_files = True
                for file_id in file_ids:
                    file_result = await db.execute(
                        select(File).where(File.id == file_id)
                    )
                    file = file_result.scalar_one_or_none()
                    if file:
                        files_data.append({
                            "file_type": file.file_type,
                            "mime_type": file.mime_type,
                            "file_path": file.file_path
                        })

            # Create multimodal content if there are files or image URLs
            if files_data or image_urls:
                user_content = multimodal_service.create_multimodal_content(
                    text=content,
                    files=files_data if files_data else None,
                    image_urls=image_urls
                )
            else:
                user_content = content

            # Save user message
            user_message = Message(
                conversation_id=conversation_id,
                role="user",
                content=content,
                has_files=has_files
            )
            db.add(user_message)
            await db.commit()
            await db.refresh(user_message)

            # Link files to message if any
            if file_ids:
                for file_id in file_ids:
                    file_result = await db.execute(
                        select(File).where(File.id == file_id)
                    )
                    file = file_result.scalar_one_or_none()
                    if file:
                        file.message_id = user_message.id
                await db.commit()

            # Send user message event
            yield {
                "event": "user_message",
                "data": json.dumps({
                    "id": user_message.id,
                    "content": content,
                    "has_files": has_files
                })
            }

            # Format messages for LLM
            messages = llm_service.format_messages(
                formatted_history,
                user_content,
                system_prompt=conversation.system_prompt
            )

            # Stream LLM response
            assistant_content = ""
            thinking_content = ""
            stream = llm_service.chat_completion(
                model=conversation.model_name,
                messages=messages,
                stream=True,
                temperature=conversation.temperature,
                top_p=conversation.top_p,
                top_k=conversation.top_k
            )
            async for chunk in stream:
                chunk_type = chunk.get("type", "content")
                chunk_text = chunk.get("content", "")

                if chunk_type == "thinking":
                    thinking_content += chunk_text
                    if conversation.enable_thinking:
                        yield {
                            "event": "thinking",
                            "data": json.dumps({"content": chunk_text})
                        }
                else:
                    assistant_content += chunk_text
                    yield {
                        "event": "message",
                        "data": json.dumps({"content": chunk_text})
                    }

            # Save assistant message
            assistant_message = Message(
                conversation_id=conversation.id,
                role="assistant",
                content=assistant_content,
                thinking_content=thinking_content if (thinking_content and conversation.enable_thinking) else None,
                has_files=False
            )
            db.add(assistant_message)
            conversation.updated_at = datetime.utcnow()
            await db.commit()
            await db.refresh(assistant_message)

            yield {
                "event": "done",
                "data": json.dumps({
                    "id": assistant_message.id,
                    "content": assistant_content,
                    "thinking_content": thinking_content if (thinking_content and conversation.enable_thinking) else None
                })
            }

        except Exception as e:
            yield {
                "event": "error",
                "data": json.dumps({"error": str(e)})
            }
    return EventSourceResponse(event_generator())


@router.delete("/{conversation_id}/messages", status_code=204)
async def clear_messages(
    conversation_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Clear all messages in a conversation"""
    try:
        # Verify conversation exists
        conv_result = await db.execute(
            select(Conversation).where(Conversation.id == conversation_id)
        )
        conversation = conv_result.scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")

        # Delete all messages in the conversation
        await db.execute(
            delete(Message).where(Message.conversation_id == conversation_id)
        )
        await db.commit()

        return None
    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to clear messages: {str(e)}")
