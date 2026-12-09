"""Business logic for the Exam Trend Analyzer."""
import uuid
from pathlib import Path
from typing import List, Dict

from fastapi import UploadFile

from app.config.settings import settings
from app.utils.file_validator import validate_file
from app.rag.document_loader import load_document_text
from app.ai.trend_analyzer import analyze_trends


def _save_temp_file(file: UploadFile) -> str:
    filename = file.filename or "uploaded-paper"
    ext = Path(filename).suffix.lower()
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)

    dest_path = upload_dir / f"trend_{uuid.uuid4().hex}{ext}"
    contents = file.file.read()
    validate_file(filename, len(contents))
    dest_path.write_bytes(contents)
    return str(dest_path)


def analyze_uploaded_papers(files: List[UploadFile]) -> Dict:
    if not files:
        raise ValueError("Upload at least one past paper")

    temp_paths = []
    try:
        paper_texts = []
        for file in files:
            path = _save_temp_file(file)
            temp_paths.append(path)
            paper_texts.append(load_document_text(path))
        return analyze_trends(paper_texts)
    finally:
        for path in temp_paths:
            try:
                Path(path).unlink(missing_ok=True)
            except OSError:
                pass
