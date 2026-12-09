"""
Pydantic schemas for quiz generation, submission, and knowledge-gap results.
"""
from typing import List, Optional, Dict

from pydantic import BaseModel, Field

QUESTION_TYPES = ["MCQ", "Short Answer", "True/False"]


class QuizGenerateRequest(BaseModel):
    document_id: int
    easy: int = Field(5, ge=0, le=50)
    medium: int = Field(3, ge=0, le=50)
    hard: int = Field(2, ge=0, le=50)
    question_types: List[str] = Field(default_factory=lambda: ["MCQ", "Short Answer", "True/False"])


class QuizQuestionOut(BaseModel):
    id: int
    question: str
    question_type: str
    difficulty: str
    options: Optional[List[str]] = None


class QuizGenerateResponse(BaseModel):
    quiz_id: int
    questions: List[QuizQuestionOut]


class QuizAnswerSubmit(BaseModel):
    quiz_question_id: int
    student_answer: str


class QuizSubmitResponse(BaseModel):
    score: int
    total: int


class QuizResultOut(BaseModel):
    quiz_id: int
    score: int
    total: int


class TopicPerformance(BaseModel):
    topic: str
    percentage: float
    status: str  # Strong / Good / Weak / Very Weak


class KnowledgeGapResponse(BaseModel):
    quiz_id: int
    topics: List[TopicPerformance]
    weak_topics: List[str]
