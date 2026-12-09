"""
POST /notes/generate
POST /notes/explain
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.schemas.document import NotesRequest, NotesResponse, ExplainRequest, ExplainResponse
from app.utils.security import get_current_user
from app.services import notes_service

router = APIRouter(prefix="/notes", tags=["Notes"])


@router.post("/generate", response_model=NotesResponse)
def generate(payload: NotesRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        notes = notes_service.get_notes_for_document(db, payload.document_id, payload.style, user)
    except ValueError as e:
        status_code = 409 if "not ready" in str(e) else 404
        raise HTTPException(status_code=status_code, detail=str(e))
    return {"document_id": payload.document_id, "style": payload.style, "notes": notes}


@router.post("/explain", response_model=ExplainResponse)
def explain(payload: ExplainRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        explanation, sources = notes_service.get_explanation_for_topic(
            db, payload.document_id, payload.topic, payload.mode, user
        )
    except ValueError as e:
        status_code = 409 if "not ready" in str(e) else 404
        raise HTTPException(status_code=status_code, detail=str(e))
    return {"mode": payload.mode, "explanation": explanation, "sources": sources}
