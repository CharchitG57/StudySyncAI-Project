"""
Generates embeddings for text chunks using a local Ollama embedding model.
Requires: `ollama pull nomic-embed-text` (or another embedding-capable model).
"""
import hashlib
import math
from typing import List

import ollama

from app.config.settings import settings


def _fallback_embedding(text: str, dim: int = 768) -> List[float]:
    words = text.lower().split()
    vec = [0.0] * dim
    for i, w in enumerate(words):
        h = int(hashlib.md5(w.encode("utf-8")).hexdigest(), 16)
        pos = h % dim
        vec[pos] += 1.0 / (1.0 + math.log(i + 1))
    norm = math.sqrt(sum(x * x for x in vec)) or 1.0
    return [x / norm for x in vec]


import socket
from urllib.parse import urlparse


def _is_ollama_available() -> bool:
    try:
        parsed = urlparse(settings.ollama_host)
        host = parsed.hostname or "127.0.0.1"
        port = parsed.port or 11434
        with socket.create_connection((host, port), timeout=0.15):
            return True
    except Exception:
        return False


def embed_text(text: str) -> List[float]:
    """Embed a single string with Ollama or fallback to local deterministic vector."""
    if not _is_ollama_available():
        return _fallback_embedding(text)

    try:
        client = ollama.Client(host=settings.ollama_host, timeout=3.0)
        response = client.embeddings(model=settings.ollama_embed_model, prompt=text)
        return response["embedding"]
    except Exception:
        return _fallback_embedding(text)


def embed_batch(texts: List[str]) -> List[List[float]]:
    """Embed a list of strings."""
    return [embed_text(t) for t in texts]

