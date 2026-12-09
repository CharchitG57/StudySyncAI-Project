"""
Generates a topic explanation in the student's chosen mode (beginner / simple /
exam-oriented / interview-oriented / one-line), grounded in their own notes via RAG.
"""
from typing import Tuple, List

from app.rag.rag_pipeline import get_context_for_query
from app.ai.llm import generate
from app.ai.prompts import build_explanation_prompt


def explain_topic(document_id: int, topic: str, mode: str = "simple") -> Tuple[str, List[str]]:
    context = get_context_for_query(document_id, topic, top_k=4)
    prompt = build_explanation_prompt(topic, context, mode=mode)
    explanation = generate(prompt)
    return explanation, context
