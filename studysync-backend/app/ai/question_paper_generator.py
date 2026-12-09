"""
Generates a full question paper according to the teacher's spec, and validates
the returned mark total against what was requested (never blindly trust the LLM).
"""
from typing import List, Dict

from app.ai.llm import generate_json
from app.ai.prompts import build_question_paper_prompt


def generate_question_paper(
    subject: str,
    units: List[str],
    total_marks: int,
    num_questions: int,
    easy_pct: int,
    medium_pct: int,
    hard_pct: int,
    question_types: List[str],
) -> List[Dict]:
    if easy_pct + medium_pct + hard_pct != 100:
        raise ValueError("Difficulty percentages must sum to 100")

    prompt = build_question_paper_prompt(
        subject, units, total_marks, num_questions,
        easy_pct, medium_pct, hard_pct, question_types,
    )
    result = generate_json(prompt)
    if not isinstance(result, dict):
        raise ValueError("AI returned an invalid question-paper response. Please try again.")
    questions = result.get("questions", [])
    if not isinstance(questions, list) or len(questions) != num_questions:
        raise ValueError(f"AI generated {len(questions) if isinstance(questions, list) else 0} questions, but {num_questions} were requested. Please try again.")

    required_fields = {"question_text", "difficulty", "question_type", "marks"}
    allowed_difficulties = {"easy", "medium", "hard"}
    allowed_types = set(question_types)
    for index, q in enumerate(questions, start=1):
        if not isinstance(q, dict) or not required_fields.issubset(q):
            raise ValueError(f"AI returned an invalid question at position {index}.")
        if q["difficulty"] not in allowed_difficulties:
            raise ValueError(f"AI returned an invalid difficulty at position {index}.")
        if allowed_types and q["question_type"] not in allowed_types:
            raise ValueError(f"AI returned an unsupported question type at position {index}.")
        if not isinstance(q["marks"], int) or q["marks"] <= 0:
            raise ValueError(f"Question {index} must have a positive integer mark value.")
        if not str(q["question_text"]).strip():
            raise ValueError(f"Question {index} is empty.")

    _validate_marks(questions, total_marks)
    return questions


def _validate_marks(questions: List[Dict], total_marks: int) -> None:
    generated_total = sum(q["marks"] for q in questions)
    if generated_total != total_marks:
        raise ValueError(
            f"AI generated a {generated_total}-mark paper, but {total_marks} marks were requested. Please try again."
        )
