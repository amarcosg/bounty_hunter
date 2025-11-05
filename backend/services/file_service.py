import aiofiles
import os
from fastapi import UploadFile
from config import settings
import uuid


async def save_upload_file(upload_file: UploadFile) -> str:
    """
    Save an uploaded file and return the URL
    """
    # Create uploads directory if it doesn't exist
    os.makedirs(settings.upload_dir, exist_ok=True)

    # Generate unique filename
    file_extension = os.path.splitext(upload_file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(settings.upload_dir, unique_filename)

    # Save file
    async with aiofiles.open(file_path, 'wb') as f:
        content = await upload_file.read()
        await f.write(content)

    # Return URL (in production, this would be a CDN URL)
    return f"/uploads/{unique_filename}"


def delete_file(file_path: str):
    """
    Delete a file from storage
    """
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
    except Exception as e:
        print(f"Error deleting file {file_path}: {e}")
