"""
Centralized prompt templates. Keeping these in one file makes it easy to
iterate on prompt quality without touching generator/service logic.
"""
from typing import List

MODE_INSTRUCTIONS = {
    "beginner": "Explain like the student has never seen this topic before. Use simple words and a relatable example.",
    "simple": "Explain clearly and simply, avoiding unnecessary jargon.",
    "exam": "Answer in the precise, structured style expected in a written exam.",
    "interview": "Answer the way you'd explain it in a technical interview — concise but demonstrating depth.",
    "one-line": "Give a single-sentence revision-style summary. Nothing more.",
}


def build_notes_prompt(document_text: str, style: str = "bullet") -> str:
    style_instruction = {
        "summary": "Write a concise paragraph summary of the chapter.",
        "bullet": "Produce clear bullet-point notes covering key concepts, definitions, and examples.",
        "exam-oriented": "Produce notes optimized for exam revision: definitions, key formulas/points, and likely exam angles.",
    }.get(style, "Produce clear bullet-point notes.")

    return f"""You are generating study notes from the material below, retrieved from the
student's own uploaded document via RAG.
{style_instruction}

MATERIAL:
{document_text}

Notes:"""


def build_explanation_prompt(topic: str, context: List[str], mode: str = "simple") -> str:
    context_block = "\n---\n".join(context) if context else "(no matching notes found)"
    instruction = MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["simple"])

    return f"""You are StudySync AI. Explain the topic below using ONLY the student's own
uploaded notes as grounding context. If the notes don't cover it, say so clearly instead
of making something up.

STUDENT'S NOTES (relevant excerpts):
{context_block}

INSTRUCTION: {instruction}

TOPIC: {topic}

Explanation:"""


def build_quiz_prompt(document_text: str, easy: int, medium: int, hard: int, question_types: List[str]) -> str:
    total = easy + medium + hard
    types_str = ", ".join(question_types)

    return f"""Generate exactly {total} quiz questions from the material below:
{easy} easy, {medium} medium, {hard} hard.
Use only these question types: {types_str}.

MATERIAL:
{document_text}

Return ONLY valid JSON in this exact shape, no extra commentary:
{{
  "questions": [
    {{
      "question": "...",
      "question_type": "MCQ|Short Answer|True/False",
      "options": ["...", "...", "...", "..."],
      "correct_answer": "...",
      "difficulty": "easy|medium|hard",
      "topic": "..."
    }}
  ]
}}
For "Short Answer" and "True/False" question types, "options" may be an empty list."""


def build_question_paper_prompt(subject: str, units: List[str], total_marks: int,
                                 num_questions: int, easy_pct: int, medium_pct: int,
                                 hard_pct: int, question_types: List[str]) -> str:
    units_str = ", ".join(units)
    types_str = ", ".join(question_types)

    return f"""Generate a question paper for the subject "{subject}" covering units: {units_str}.

Total marks: {total_marks}
Number of questions: {num_questions}
Difficulty distribution: Easy {easy_pct}%, Medium {medium_pct}%, Hard {hard_pct}%
Allowed question types: {types_str}

Return ONLY valid JSON in this exact shape, no extra commentary:
{{
  "questions": [
    {{
      "question_text": "...",
      "question_type": "MCQ|Short Answer|Long Answer",
      "difficulty": "easy|medium|hard",
      "marks": 0
    }}
  ]
}}
Ensure the sum of "marks" across all questions equals {total_marks}."""


def build_trend_extraction_prompt(paper_text: str) -> str:
    return f"""Extract the list of distinct topics/concepts tested by the questions in this
exam paper. Return ONLY JSON: {{"topics": ["...", "..."]}}

PAPER TEXT:
{paper_text}
"""
