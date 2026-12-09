"""
Business logic for the teacher's AI Question Paper Generator.
"""
from typing import List, Dict

from sqlalchemy.orm import Session

from app.models.question_paper import QuestionPaper
from app.models.question import PaperQuestion
from app.models.user import User
from app.ai.question_paper_generator import generate_question_paper


def create_question_paper(
    db: Session,
    subject: str,
    units: List[str],
    total_marks: int,
    num_questions: int,
    easy_pct: int,
    medium_pct: int,
    hard_pct: int,
    question_types: List[str],
    teacher: User,
) -> QuestionPaper:
    if not subject.strip():
        raise ValueError("Subject is required")
    if not units:
        raise ValueError("At least one unit is required")
    if total_marks <= 0 or num_questions <= 0:
        raise ValueError("Total marks and number of questions must be positive")
    if not question_types:
        raise ValueError("Select at least one question type")

    generated = generate_question_paper(
        subject=subject, units=units, total_marks=total_marks, num_questions=num_questions,
        easy_pct=easy_pct, medium_pct=medium_pct, hard_pct=hard_pct, question_types=question_types,
    )

    paper = QuestionPaper(
        teacher_id=teacher.id, subject=subject, units=", ".join(units), total_marks=total_marks,
        easy_pct=easy_pct, medium_pct=medium_pct, hard_pct=hard_pct,
    )
    db.add(paper)
    db.commit()
    db.refresh(paper)

    for q in generated:
        db.add(PaperQuestion(
            paper_id=paper.id,
            question_text=q["question_text"],
            difficulty=q["difficulty"],
            question_type=q["question_type"],
            marks=q["marks"],
        ))
    db.commit()
    db.refresh(paper)
    return paper


def get_owned_paper(db: Session, paper_id: int, teacher: User) -> QuestionPaper:
    paper = db.query(QuestionPaper).filter(
        QuestionPaper.id == paper_id, QuestionPaper.teacher_id == teacher.id
    ).first()
    if not paper:
        raise ValueError("Question paper not found")
    return paper
