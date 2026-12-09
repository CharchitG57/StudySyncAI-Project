"""
GET /knowledge-gap/{quiz_id}
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.schemas.quiz import KnowledgeGapResponse
from app.utils.security import get_current_user
from app.services import knowledge_gap_service

router = APIRouter(prefix="/knowledge-gap", tags=["Knowledge Gap"])


@router.get("/{quiz_id}", response_model=KnowledgeGapResponse)
def knowledge_gap(quiz_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        return knowledge_gap_service.analyze_knowledge_gap(db, quiz_id, user)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
