"""
Question models:
  - QuizQuestion: one question within a student's quiz attempt (MCQ / True-False / Short Answer)
  - PaperQuestion: one question within a teacher-generated question paper
"""
from sqlalchemy import Column, Integer, String, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.database.database import Base


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"))
    question = Column(Text, nullable=False)
    question_type = Column(String, default="MCQ")  # MCQ / Short Answer / True/False
    difficulty = Column(String, nullable=False)  # easy / medium / hard
    topic = Column(String, nullable=True)
    options_json = Column(Text, nullable=True)  # JSON-encoded list, for MCQ
    correct_answer = Column(Text, nullable=False)
    student_answer = Column(Text, nullable=True)
    is_correct = Column(Integer, nullable=True)  # 0/1, null until answered

    quiz = relationship("Quiz", back_populates="questions")


class PaperQuestion(Base):
    __tablename__ = "paper_questions"

    id = Column(Integer, primary_key=True, index=True)
    paper_id = Column(Integer, ForeignKey("question_papers.id"))
    question_text = Column(Text, nullable=False)
    difficulty = Column(String, nullable=False)
    question_type = Column(String, nullable=False)  # MCQ / Short Answer / Long Answer
    marks = Column(Integer, nullable=False)

    paper = relationship("QuestionPaper", back_populates="questions")
