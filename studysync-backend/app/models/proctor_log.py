"""
ProctorLog model — records periodic proctoring checks and face verification results.
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship

from app.database.database import Base


class ProctorLog(Base):
    __tablename__ = "proctor_logs"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    status = Column(String(30), default="MATCH")  # MATCH, MISMATCH, NO_FACE
    confidence = Column(Float, default=1.0)
    details = Column(String(255), nullable=True)
    snapshot = Column(Text, nullable=True)  # Frame captured during check

    quiz = relationship("Quiz", back_populates="proctor_logs")
