"""
Quiz model — a generated quiz attempt tied to a document, with optional proctoring.
"""
from datetime import datetime

from sqlalchemy import Column, Integer, ForeignKey, DateTime, String, Text
from sqlalchemy.orm import relationship

from app.database.database import Base


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    document_id = Column(Integer, ForeignKey("documents.id"))
    score = Column(Integer, default=0)
    total_questions = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Proctoring & Exam Identity Verification
    proctoring_enabled = Column(Integer, default=0)  # 0: disabled, 1: enabled
    proctoring_status = Column(String(50), default="NOT_REQUIRED")  # NOT_REQUIRED, ACTIVE, PASSED, FLAGGED_MISMATCH, FLAGGED_NO_FACE
    flagged_reason = Column(Text, nullable=True)
    flagged_at = Column(DateTime, nullable=True)
    consecutive_mismatches = Column(Integer, default=0)
    reference_snapshot = Column(Text, nullable=True)  # Session-only reference snapshot (base64)
    last_snapshot = Column(Text, nullable=True)       # Last checked / violation snapshot (base64)

    user = relationship("User", back_populates="quizzes")
    document = relationship("Document", back_populates="quizzes")
    questions = relationship("QuizQuestion", back_populates="quiz")
    proctor_logs = relationship("ProctorLog", back_populates="quiz", cascade="all, delete-orphan")
