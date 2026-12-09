"""
Splits long document text into overlapping chunks suitable for embedding.
"""
from typing import List


def split_text(text: str, chunk_size: int = 800, chunk_overlap: int = 150) -> List[str]:
    """
    Split text into chunks of ~chunk_size characters with chunk_overlap
    characters shared between consecutive chunks (keeps context continuous).
    """
    text = text.strip()
    if not text:
        return []

    chunks = []
    start = 0
    text_len = len(text)

    while start < text_len:
        end = min(start + chunk_size, text_len)
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end == text_len:
            break
        start = end - chunk_overlap  # step back for overlap

    return chunks
