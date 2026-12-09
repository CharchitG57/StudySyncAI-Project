"""
QuestionPaper model — a teacher-generated exam paper.
"""
from datetime import datetime

from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship

from app.database.database import Base


class QuestionPaper(Base):
    __tablename__ = "question_papers"

    id = Column(Integer, primary_key=True, index=True)
    teacher_id = Column(Integer, ForeignKey("users.id"))
    subject = Column(String, nullable=False)
    units = Column(String, nullable=True)  # comma-separated
    total_marks = Column(Integer, nullable=False)
    easy_pct = Column(Integer, default=30)
    medium_pct = Column(Integer, default=50)
    hard_pct = Column(Integer, default=20)
    created_at = Column(DateTime, default=datetime.utcnow)

    teacher = relationship("User", back_populates="question_papers")
    questions = relationship("PaperQuestion", back_populates="paper")
