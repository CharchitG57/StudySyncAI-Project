"""
Extracts text from PDF files.
"""
from pypdf import PdfReader


def parse_pdf(file_path: str) -> str:
    reader = PdfReader(file_path)
    text_parts = []
    for page_num, page in enumerate(reader.pages, start=1):
        page_text = page.extract_text() or ""
        text_parts.append(f"[Page {page_num}]\n{page_text}")
    return "\n\n".join(text_parts)
