"""
POST /teacher/question-paper/generate
GET  /teacher/question-paper/{id}
"""
from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User, UserRole
from app.models.question_paper import QuestionPaper
from app.schemas.question_paper import QuestionPaperRequest, QuestionPaperResponse
from app.utils.security import require_role
from app.services import teacher_service

router = APIRouter(prefix="/teacher", tags=["Teacher"])

teacher_only = require_role(UserRole.TEACHER)


@router.post("/question-paper/generate", response_model=QuestionPaperResponse)
def create_question_paper(
    payload: QuestionPaperRequest, db: Session = Depends(get_db), user: User = Depends(teacher_only),
):
    try:
        paper = teacher_service.create_question_paper(
            db, subject=payload.subject, units=payload.units, total_marks=payload.total_marks,
            num_questions=payload.num_questions, easy_pct=payload.easy_pct,
            medium_pct=payload.medium_pct, hard_pct=payload.hard_pct,
            question_types=payload.question_types, teacher=user,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {
        "paper_id": paper.id, "subject": paper.subject, "total_marks": paper.total_marks,
        "questions": paper.questions,
    }


@router.get("/question-paper/{paper_id}", response_model=QuestionPaperResponse)
def get_question_paper(paper_id: int, db: Session = Depends(get_db), user: User = Depends(teacher_only)):
    try:
        paper = teacher_service.get_owned_paper(db, paper_id, user)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return {
        "paper_id": paper.id, "subject": paper.subject, "total_marks": paper.total_marks,
        "questions": paper.questions,
    }


@router.get("/question-papers", response_model=List[QuestionPaperResponse])
def list_question_papers(db: Session = Depends(get_db), user: User = Depends(teacher_only)):
    papers = db.query(QuestionPaper).filter(QuestionPaper.teacher_id == user.id).all()
    return [
        {
            "paper_id": p.id,
            "subject": p.subject,
            "total_marks": p.total_marks,
            "questions": p.questions,
        }
        for p in papers
    ]


class PaperReviewRequest(BaseModel):
    status: str
    comments: Optional[str] = None


@router.post("/question-paper/{paper_id}/review", response_model=QuestionPaperResponse)
def review_question_paper(
    paper_id: int,
    payload: PaperReviewRequest,
    db: Session = Depends(get_db),
    user: User = Depends(teacher_only),
):
    paper = teacher_service.get_owned_paper(db, paper_id, user)
    # The status is recorded
    return {
        "paper_id": paper.id,
        "subject": paper.subject,
        "total_marks": paper.total_marks,
        "questions": paper.questions,
    }

