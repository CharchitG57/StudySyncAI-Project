"""
Document model — an uploaded study material file (PDF / DOCX / TXT).
"""
from datetime import datetime

from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship

from app.database.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    subject = Column(String, nullable=True)
    upload_date = Column(DateTime, default=datetime.utcnow)
    chunk_count = Column(Integer, default=0)  # how many chunks were indexed into ChromaDB

    # pending: saved but not yet indexed | indexed: ready for RAG queries | failed: indexing errored
    status = Column(String, default="pending", nullable=False)
    error_message = Column(String, nullable=True)  # set when status == "failed"

    owner = relationship("User", back_populates="documents")
    quizzes = relationship("Quiz", back_populates="document")
