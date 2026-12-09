"""
Pydantic schemas for documents, notes, and explanation requests.
"""
from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field


class DocumentOut(BaseModel):
    id: int
    filename: str
    subject: Optional[str] = None
    upload_date: datetime
    chunk_count: int
    status: str
    error_message: Optional[str] = None

    class Config:
        from_attributes = True


class NotesRequest(BaseModel):
    document_id: int
    style: str = Field("bullet", pattern="^(summary|bullet|exam-oriented)$")  # summary / bullet / exam-oriented


class NotesResponse(BaseModel):
    document_id: int
    style: str
    notes: str


MODE_CHOICES = ["beginner", "simple", "exam", "interview", "one-line"]


class ExplainRequest(BaseModel):
    document_id: int
    topic: str = Field(min_length=1, max_length=300)
    mode: str = Field("simple", pattern="^(beginner|simple|exam|interview|one-line)$")


class ExplainResponse(BaseModel):
    mode: str
    explanation: str
    sources: List[str] = Field(default_factory=list)
