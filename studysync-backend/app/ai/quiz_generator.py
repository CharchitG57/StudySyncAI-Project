"""
Generates quiz questions from a document's RAG-retrieved chunks (not the whole
document blindly), and supports MCQ / Short Answer / True-False question types.
"""
from typing import List, Dict

from app.rag.rag_pipeline import get_document_overview
from app.ai.llm import generate_json
from app.ai.prompts import build_quiz_prompt


def generate_quiz(document_id: int, easy: int, medium: int, hard: int, question_types: List[str]) -> List[Dict]:
    # Pull a broad sample of the document's relevant content for the LLM to draw from
    sample_chunks = get_document_overview(document_id, top_k=8)
    document_text = "\n\n".join(sample_chunks)

    prompt = build_quiz_prompt(document_text, easy, medium, hard, question_types)
    result = generate_json(prompt)
    return result.get("questions", [])
