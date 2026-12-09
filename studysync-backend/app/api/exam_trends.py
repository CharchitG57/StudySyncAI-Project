"""
POST /exam-trends/analyze
"""
from typing import List

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException

from app.models.user import User
from app.schemas.question_paper import ExamTrendResponse
from app.utils.security import get_current_user
from app.services import exam_trend_service

router = APIRouter(prefix="/exam-trends", tags=["Exam Trends"])


@router.post("/analyze", response_model=ExamTrendResponse)
def analyze_trends(files: List[UploadFile] = File(...), user: User = Depends(get_current_user)):
    try:
        return exam_trend_service.analyze_uploaded_papers(files)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
