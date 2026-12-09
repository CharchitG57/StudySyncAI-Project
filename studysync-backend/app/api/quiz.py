"""
POST /quiz/generate
POST /quiz/{quiz_id}/submit
GET  /quiz/{quiz_id}/result
"""
import json
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.question import QuizQuestion
from app.schemas.quiz import (
    QuizGenerateRequest, QuizGenerateResponse, QuizAnswerSubmit,
    QuizSubmitResponse, QuizResultOut,
)
from app.utils.security import get_current_user
from app.services import quiz_service

router = APIRouter(prefix="/quiz", tags=["Quiz"])


@router.post("/generate", response_model=QuizGenerateResponse)
def create_quiz(payload: QuizGenerateRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        quiz = quiz_service.create_quiz(
            db, payload.document_id, payload.easy, payload.medium, payload.hard,
            payload.question_types, user,
        )
    except ValueError as e:
        status_code = 409 if "not ready" in str(e) else 404
        raise HTTPException(status_code=status_code, detail=str(e))

    questions = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz.id).all()
    return {
        "quiz_id": quiz.id,
        "questions": [
            {
                "id": q.id,
                "question": q.question,
                "question_type": q.question_type,
                "difficulty": q.difficulty,
                "options": json.loads(q.options_json) if q.options_json else [],
            }
            for q in questions
        ],
    }


@router.post("/{quiz_id}/submit", response_model=QuizSubmitResponse)
def submit_quiz(
    quiz_id: int, answers: List[QuizAnswerSubmit],
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    try:
        result = quiz_service.submit_quiz_answers(
            db, quiz_id, [a.model_dump() for a in answers], user
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return result


@router.get("/{quiz_id}/result", response_model=QuizResultOut)
def get_result(quiz_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        quiz = quiz_service.get_quiz_owned(db, quiz_id, user)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return {"quiz_id": quiz.id, "score": quiz.score, "total": quiz.total_questions}
