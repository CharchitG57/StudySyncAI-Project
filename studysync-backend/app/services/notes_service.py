"""
Business logic for Smart Notes generation and Explanation-mode requests.
Both require the document to belong to the requesting student.
"""
from typing import Tuple, List

from sqlalchemy.orm import Session

from app.models.user import User
from app.services.document_service import get_owned_document
from app.ai.notes_generator import generate_notes
from app.ai.explanation_generator import explain_topic


def get_notes_for_document(db: Session, document_id: int, style: str, user: User) -> str:
    doc = get_owned_document(db, document_id, user)
    if not doc:
        raise ValueError("Document not found")
    if doc.status != "indexed":
        raise ValueError(f"Document is not ready yet (status: {doc.status}). Try again after it finishes indexing.")
    return generate_notes(document_id, style=style)


def get_explanation_for_topic(db: Session, document_id: int, topic: str, mode: str, user: User) -> Tuple[str, List[str]]:
    doc = get_owned_document(db, document_id, user)
    if not doc:
        raise ValueError("Document not found")
    if doc.status != "indexed":
        raise ValueError(f"Document is not ready yet (status: {doc.status}). Try again after it finishes indexing.")
    return explain_topic(document_id, topic, mode=mode)
