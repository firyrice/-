from fastapi import APIRouter, Depends, HTTPException, UploadFile, File as FastAPIFile
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import os
import uuid
from pathlib import Path
from app.database import get_db
from app.models import File
from app.schemas import FileResponse
from app.config import settings

router = APIRouter()


@router.post("/upload", response_model=List[FileResponse], status_code=201)
async def upload_files(
    files: List[UploadFile] = FastAPIFile(...),
    db: AsyncSession = Depends(get_db)
):
    """Upload one or more files"""
    uploaded_files = []

    try:
        for file in files:
            # Validate file type
            mime_type = file.content_type
            file_type = None

            if mime_type in settings.allowed_image_types_list:
                file_type = "image"
                max_size = settings.MAX_IMAGE_SIZE
                upload_dir = Path(settings.UPLOAD_DIR) / "images"
            elif mime_type in settings.allowed_video_types_list:
                file_type = "video"
                max_size = settings.MAX_VIDEO_SIZE
                upload_dir = Path(settings.UPLOAD_DIR) / "videos"
            else:
                raise HTTPException(
                    status_code=400,
                    detail=f"Unsupported file type: {mime_type}"
                )

            # Read file content
            content = await file.read()
            file_size = len(content)

            # Validate file size
            if file_size > max_size:
                raise HTTPException(
                    status_code=400,
                    detail=f"File too large. Maximum size: {max_size} bytes"
                )

            # Create upload directory if not exists
            upload_dir.mkdir(parents=True, exist_ok=True)

            # Generate unique filename
            file_extension = Path(file.filename).suffix
            unique_filename = f"{uuid.uuid4()}{file_extension}"
            file_path = upload_dir / unique_filename

            # Save file
            with open(file_path, "wb") as f:
                f.write(content)

            # Create database record
            db_file = File(
                message_id="",  # Will be set when message is created
                file_type=file_type,
                file_name=file.filename,
                file_path=str(file_path),
                file_size=file_size,
                mime_type=mime_type
            )
            db.add(db_file)
            await db.commit()
            await db.refresh(db_file)

            uploaded_files.append(db_file)

        return uploaded_files

    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to upload files: {str(e)}")


@router.get("/{file_id}", response_model=FileResponse)
async def get_file(
    file_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get file information"""
    try:
        result = await db.execute(
            select(File).where(File.id == file_id)
        )
        file = result.scalar_one_or_none()

        if not file:
            raise HTTPException(status_code=404, detail="File not found")

        return file
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get file: {str(e)}")
