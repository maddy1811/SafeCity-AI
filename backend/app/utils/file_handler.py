"""
utils/file_handler.py — Async file upload utilities.

Saves uploaded files to /uploads/<subfolder>/ and returns the
relative path to store in MongoDB.
"""
import os
import uuid
import aiofiles
from fastapi import UploadFile, HTTPException
from app.config import settings

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "video/quicktime", "video/x-msvideo"}
ALLOWED_ALL = ALLOWED_IMAGE_TYPES | ALLOWED_VIDEO_TYPES

MAX_BYTES = settings.MAX_FILE_SIZE_MB * 1024 * 1024


def _ensure_dir(path: str):
    os.makedirs(path, exist_ok=True)


def _unique_filename(original: str) -> str:
    ext = os.path.splitext(original)[-1].lower()
    return f"{uuid.uuid4().hex}{ext}"


async def save_upload(
    file: UploadFile,
    subfolder: str = "evidence",
    allowed_types: set = ALLOWED_ALL,
) -> str:
    """
    Save an uploaded file to disk.

    Args:
        file: FastAPI UploadFile object.
        subfolder: Subdirectory under /uploads (e.g. 'evidence', 'avatars').
        allowed_types: Set of permitted MIME types.

    Returns:
        Relative URL path: "uploads/evidence/abc123.jpg"

    Raises:
        HTTPException 400 for bad file type or oversized file.
    """
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{file.content_type}' is not allowed.",
        )

    # Read content to check size
    content = await file.read()
    if len(content) > MAX_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds maximum size of {settings.MAX_FILE_SIZE_MB} MB.",
        )

    # Save file
    dest_dir = os.path.join(settings.UPLOAD_DIR, subfolder)
    _ensure_dir(dest_dir)

    filename = _unique_filename(file.filename or "upload")
    dest_path = os.path.join(dest_dir, filename)

    async with aiofiles.open(dest_path, "wb") as out:
        await out.write(content)

    # Return a URL-friendly relative path
    return f"{settings.UPLOAD_DIR}/{subfolder}/{filename}"


async def save_multiple_uploads(files: list[UploadFile], subfolder: str = "evidence") -> list[str]:
    """Save multiple files and return list of paths."""
    paths = []
    for file in files:
        if file.filename:  # skip empty file slots
            path = await save_upload(file, subfolder)
            paths.append(path)
    return paths
