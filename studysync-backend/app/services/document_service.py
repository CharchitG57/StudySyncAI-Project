"""
Business logic for uploading, listing, and deleting study material documents.
"""
import uuid
from pathlib import Path
from typing import List, Optional

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.config.settings import settings
from app.models.document import Document
from app.models.user import User
from app.utils.file_validator import validate_file
from app.rag.rag_pipeline import ingest_document
from app.rag import vector_store


def _save_upload(file: UploadFile) -> str:
    ext = Path(file.filename).suffix.lower()
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)

    unique_name = f"{uuid.uuid4().hex}{ext}"
    dest_path = upload_dir / unique_name

    contents = file.file.read()
    with open(dest_path, "wb") as out_file:
        out_file.write(contents)

    return str(dest_path), len(contents)


def _generate_unique_filename(db: Session, user_id: int, filename: str) -> str:
    """
    If the student already has a document with this exact name, append
    (1), (2), etc. — same convention as most file browsers — so the list
    stays unambiguous. Only currently-existing documents block a name, so
    deleting "notes.pdf" frees that name up again for a future upload.
    """
    existing_names = {
        d.filename for d in db.query(Document).filter(Document.user_id == user_id).all()
    }
    if filename not in existing_names:
        return filename

    stem = Path(filename).stem
    ext = Path(filename).suffix
    counter = 1
    while True:
        candidate = f"{stem}({counter}){ext}"
        if candidate not in existing_names:
            return candidate
        counter += 1


def upload_and_index_document(db: Session, file: UploadFile, subject: Optional[str], user: User) -> Document:
    # Peek size for validation without fully consuming the stream twice
    file.file.seek(0, 2)
    size = file.file.tell()
    file.file.seek(0)
    validate_file(file.filename, size)

    file_path, _ = _save_upload(file)
    display_filename = _generate_unique_filename(db, user.id, file.filename)

    document = Document(
        user_id=user.id, filename=display_filename, file_path=file_path, subject=subject,
        status="pending",
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    _index_document(db, document)
    return document


def _index_document(db: Session, document: Document) -> None:
    """Runs the RAG ingestion step and records success/failure on the document
    itself, rather than letting an indexing error (e.g. Ollama being down)
    surface as a raw 500 and leave the document in an ambiguous state."""
    try:
        chunk_count = ingest_document(document.id, document.file_path)
        document.chunk_count = chunk_count
        document.status = "indexed"
        document.error_message = None
    except Exception as e:
        document.status = "failed"
        document.error_message = str(e)
    db.commit()
    db.refresh(document)


def retry_indexing(db: Session, document_id: int, user: User) -> Document:
    document = get_owned_document(db, document_id, user)
    if not document:
        raise ValueError("Document not found")
    if document.status == "indexed":
        raise ValueError("Document is already indexed")
    _index_document(db, document)
    return document


def list_user_documents(db: Session, user: User) -> List[Document]:
    return db.query(Document).filter(Document.user_id == user.id).all()


def get_owned_document(db: Session, document_id: int, user: User) -> Optional[Document]:
    return db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()


def delete_document(db: Session, document_id: int, user: User) -> None:
    document = get_owned_document(db, document_id, user)
    if not document:
        raise ValueError("Document not found")

    # Best-effort cleanup of the file on disk and its ChromaDB collection —
    # neither should block removing the record if something's already gone
    # (e.g. indexing never ran, so there's no collection to delete).
    try:
        Path(document.file_path).unlink(missing_ok=True)
    except OSError:
        pass

    try:
        vector_store.delete_collection(document_id)
    except Exception:
        pass

    db.delete(document)
    db.commit()
