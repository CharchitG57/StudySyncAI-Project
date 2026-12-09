"""
Low-level ChromaDB client and collection management.
Each document gets its own collection (collection name = f"doc_{document_id}"),
so retrieval is always scoped to one document's own material.
"""
from typing import List

import chromadb

from app.config.settings import settings

_client = chromadb.PersistentClient(path=settings.chroma_persist_dir)


def _collection_name(document_id: int) -> str:
    return f"doc_{document_id}"


def get_collection(document_id: int):
    return _client.get_or_create_collection(_collection_name(document_id))


def add_chunks(document_id: int, chunks: List[str], embeddings: List[List[float]]) -> None:
    collection = get_collection(document_id)
    ids = [f"{document_id}_{i}" for i in range(len(chunks))]
    collection.add(ids=ids, documents=chunks, embeddings=embeddings)


def query_collection(document_id: int, query_embedding: List[float], top_k: int = 4) -> List[str]:
    collection = get_collection(document_id)
    results = collection.query(query_embeddings=[query_embedding], n_results=top_k)
    return results["documents"][0] if results["documents"] else []


def delete_collection(document_id: int) -> None:
    """Remove all indexed chunks for a document (e.g. if it's deleted)."""
    _client.delete_collection(_collection_name(document_id))
