"""
End-to-end RAG pipeline:
  ingest_document(): extract -> chunk -> embed -> store in ChromaDB
  get_context_for_query(): retrieve relevant chunks for a query
  get_document_overview(): retrieve a broad sample of a document's chunks
                            (used by Notes/Quiz generators that need general coverage,
                            not just a single query's top matches)
"""
from typing import List

from app.rag.document_loader import load_document_text
from app.rag.text_splitter import split_text
from app.rag.retriever import index_chunks, retrieve_relevant_chunks


def ingest_document(document_id: int, file_path: str) -> int:
    """Process an uploaded file end-to-end and index it for retrieval.

    Returns the number of chunks stored.
    """
    raw_text = load_document_text(file_path)
    if not raw_text.strip():
        raise ValueError("The uploaded document does not contain readable text")
    chunks = split_text(raw_text)
    if not chunks:
        raise ValueError("The uploaded document could not be split into readable text")

    # Clear any partial/old index first so retries never hit duplicate Chroma IDs.
    from app.rag import vector_store
    try:
        vector_store.delete_collection(document_id)
    except Exception:
        pass
    index_chunks(document_id, chunks)
    return len(chunks)


def get_context_for_query(document_id: int, query: str, top_k: int = 4) -> List[str]:
    return retrieve_relevant_chunks(document_id, query, top_k=top_k)


def get_document_overview(document_id: int, top_k: int = 10) -> List[str]:
    """Broad retrieval used when generating notes/quizzes that should cover
    the whole document rather than answer one narrow query."""
    return retrieve_relevant_chunks(document_id, query="key concepts and definitions", top_k=top_k)
