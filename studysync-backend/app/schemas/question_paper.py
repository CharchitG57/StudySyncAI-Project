"""
Pydantic schemas for the teacher's AI Question Paper Generator, and exam trends.
"""
from typing import List


from pydantic import BaseModel, Field


class QuestionPaperRequest(BaseModel):
    subject: str = Field(min_length=1, max_length=200)
    units: List[str] = Field(min_length=1, max_length=20)
    total_marks: int = Field(gt=0, le=1000)
    num_questions: int = Field(gt=0, le=100)
    easy_pct: int = Field(30, ge=0, le=100)
    medium_pct: int = Field(50, ge=0, le=100)
    hard_pct: int = Field(20, ge=0, le=100)
    question_types: List[str] = Field(default_factory=lambda: ["MCQ", "Short Answer", "Long Answer"])


class PaperQuestionOut(BaseModel):
    id: int
    question_text: str
    difficulty: str
    question_type: str
    marks: int

    class Config:
        from_attributes = True


class QuestionPaperResponse(BaseModel):
    paper_id: int
    subject: str
    total_marks: int
    questions: List[PaperQuestionOut]


class ExamTrendTopic(BaseModel):
    topic: str
    appeared_in: int


class ExamTrendResponse(BaseModel):
    papers_analyzed: int
    frequent_topics: List[ExamTrendTopic]
