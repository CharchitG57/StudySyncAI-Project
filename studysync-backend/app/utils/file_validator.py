"""
Validates uploaded files before they're saved / processed.
"""
from pathlib import Path

from app.config.settings import settings

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".pptx", ".ppt", ".txt", ".md", ".markdown", ".csv", ".rtf"}


def validate_file(filename: str, size_bytes: int) -> None:
    """Raises ValueError if the file fails validation."""
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported file type '{ext}'. Allowed: {sorted(ALLOWED_EXTENSIONS)}")

    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if size_bytes > max_bytes:
        raise ValueError(f"File exceeds max size of {settings.max_upload_size_mb}MB")
