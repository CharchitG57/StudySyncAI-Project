"""
Higher-level retrieval logic: embeds a query and fetches the most relevant
chunks for a document from the vector store.
"""
from typing import List

from app.rag.embeddings import embed_text, embed_batch
from app.rag import vector_store


def index_chunks(document_id: int, chunks: List[str]) -> None:
    """Embed and store all chunks for a document."""
    if not chunks:
        return
    embeddings = embed_batch(chunks)
    vector_store.add_chunks(document_id, chunks, embeddings)


def retrieve_relevant_chunks(document_id: int, query: str, top_k: int = 4) -> List[str]:
    """Return the top_k most relevant chunks for a query within one document."""
    query_embedding = embed_text(query)
    return vector_store.query_collection(document_id, query_embedding, top_k=top_k)
