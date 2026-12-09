"""
Business logic for quiz generation, answer submission, and grading.
"""
import json
from typing import List, Dict

from sqlalchemy.orm import Session

from app.models.quiz import Quiz
from app.models.question import QuizQuestion
from app.models.user import User
from app.services.document_service import get_owned_document
from app.ai.quiz_generator import generate_quiz


def create_quiz(db: Session, document_id: int, easy: int, medium: int, hard: int,
                 question_types: List[str], user: User) -> Quiz:
    doc = get_owned_document(db, document_id, user)
    if not doc:
        raise ValueError("Document not found")
    if doc.status != "indexed":
        raise ValueError(f"Document is not ready yet (status: {doc.status}). Try again after it finishes indexing.")

    expected_total = easy + medium + hard
    if not question_types:
        raise ValueError("Select at least one question type")
    generated = generate_quiz(document_id, easy, medium, hard, question_types)
    if len(generated) != expected_total:
        raise ValueError(f"AI generated {len(generated)} questions, but {expected_total} were requested. Please try again.")

    required_fields = {"question", "correct_answer", "question_type", "difficulty"}
    allowed_types = {"MCQ", "Short Answer", "True/False"}
    allowed_difficulties = {"easy", "medium", "hard"}
    for index, q in enumerate(generated, start=1):
        if not isinstance(q, dict) or not required_fields.issubset(q):
            raise ValueError(f"AI returned an invalid question at position {index}. Please try again.")
        if q["question_type"] not in allowed_types or q["difficulty"] not in allowed_difficulties:
            raise ValueError(f"AI returned unsupported question metadata at position {index}. Please try again.")
        if not str(q["question"]).strip() or not str(q["correct_answer"]).strip():
            raise ValueError(f"AI returned an incomplete question at position {index}. Please try again.")
        if q["question_type"] == "MCQ":
            options = q.get("options") or []
            if len(options) < 2:
                raise ValueError(f"MCQ question {index} does not have enough options.")

    quiz = Quiz(user_id=user.id, document_id=document_id, total_questions=len(generated))
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    for q in generated:
        db.add(QuizQuestion(
            quiz_id=quiz.id,
            question=q["question"],
            question_type=q.get("question_type", "MCQ"),
            difficulty=q.get("difficulty", "medium"),
            topic=q.get("topic"),
            options_json=json.dumps(q.get("options", [])),
            correct_answer=q["correct_answer"],
        ))
    db.commit()
    db.refresh(quiz)
    return quiz


def get_quiz_owned(db: Session, quiz_id: int, user: User) -> Quiz:
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.user_id == user.id).first()
    if not quiz:
        raise ValueError("Quiz not found")
    return quiz


def submit_quiz_answers(db: Session, quiz_id: int, answers: List[Dict], user: User) -> Dict:
    quiz = get_quiz_owned(db, quiz_id, user)
    answer_map = {a["quiz_question_id"]: a["student_answer"] for a in answers}

    questions = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz_id).all()
    correct = 0
    for q in questions:
        given = answer_map.get(q.id)
        is_correct = given is not None and given.strip().lower() == q.correct_answer.strip().lower()
        q.student_answer = given
        q.is_correct = int(is_correct)
        if is_correct:
            correct += 1

    quiz.score = correct
    db.commit()

    return {"score": correct, "total": len(questions)}
