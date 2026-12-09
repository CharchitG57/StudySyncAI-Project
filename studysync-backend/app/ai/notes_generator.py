"""
Generates chapter/document summaries and structured notes using RAG-retrieved context.
"""
from app.rag.rag_pipeline import get_document_overview
from app.ai.llm import generate
from app.ai.prompts import build_notes_prompt


def generate_notes(document_id: int, style: str = "bullet") -> str:
    chunks = get_document_overview(document_id, top_k=10)
    document_text = "\n\n".join(chunks)

    prompt = build_notes_prompt(document_text, style=style)
    return generate(prompt)
