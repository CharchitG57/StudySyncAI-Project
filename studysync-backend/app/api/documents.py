"""
POST   /documents/upload
GET    /documents/
GET    /documents/{document_id}/file
DELETE /documents/{document_id}
POST   /documents/{document_id}/retry
"""
import mimetypes
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.schemas.document import DocumentOut
from app.utils.security import get_current_user
from app.services import document_service

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("/upload", response_model=DocumentOut)
def upload_document(
    file: UploadFile = File(...),
    subject: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        return document_service.upload_and_index_document(db, file, subject, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/", response_model=List[DocumentOut])
def list_documents(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return document_service.list_user_documents(db, user)


@router.get("/{document_id}/file")
def get_document_file(document_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """
    Serves the original uploaded file. Returned with Content-Disposition:
    inline so browsers that can render the type natively (PDF, plain text)
    show it directly; types they can't render (e.g. DOCX) fall back to a
    download instead, which is standard behavior with no extra work needed.
    """
    document = document_service.get_owned_document(db, document_id, user)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = Path(document.file_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="The file is no longer available on the server")

    media_type, _ = mimetypes.guess_type(document.filename)
    return FileResponse(
        path=str(file_path),
        media_type=media_type or "application/octet-stream",
        filename=document.filename,
        content_disposition_type="inline",
    )


@router.delete("/{document_id}")
def delete_document(document_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        document_service.delete_document(db, document_id, user)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return {"deleted": True, "id": document_id}


@router.post("/{document_id}/retry", response_model=DocumentOut)
def retry_document_indexing(document_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Re-attempt indexing for a document stuck in 'failed' or 'pending' status
    (e.g. after Ollama was down at upload time and is now back up)."""
    try:
        return document_service.retry_indexing(db, document_id, user)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
