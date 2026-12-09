"""
Dispatches to the right text extractor based on file extension.
"""
from pathlib import Path

from app.utils.pdf_parser import parse_pdf
from app.utils.docx_parser import parse_docx, parse_txt


import zipfile
import xml.etree.ElementTree as ET


def _parse_pptx(file_path: str) -> str:
    text_runs = []
    try:
        with zipfile.ZipFile(file_path, "r") as z:
            for filename in sorted(z.namelist()):
                if filename.startswith("ppt/slides/slide") and filename.endswith(".xml"):
                    xml_content = z.read(filename)
                    tree = ET.fromstring(xml_content)
                    for elem in tree.iter():
                        if elem.tag.endswith("}t") and elem.text:
                            text_runs.append(elem.text)
    except Exception:
        pass
    return "\n".join(text_runs) if text_runs else parse_txt(file_path)


def load_document_text(file_path: str) -> str:
    ext = Path(file_path).suffix.lower()

    if ext == ".pdf":
        return parse_pdf(file_path)
    elif ext in (".docx", ".doc"):
        try:
            return parse_docx(file_path)
        except Exception:
            return parse_txt(file_path)
    elif ext in (".pptx", ".ppt"):
        return _parse_pptx(file_path)
    elif ext in (".txt", ".md", ".markdown", ".csv", ".rtf", ".json"):
        return parse_txt(file_path)
    else:
        # Fallback to text reading
        try:
            return parse_txt(file_path)
        except Exception:
            raise ValueError(f"Unsupported file type: {ext}")

