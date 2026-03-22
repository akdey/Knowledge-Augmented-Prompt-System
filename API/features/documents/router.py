from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from typing import List
from sqlalchemy.orm import Session
from shared.schemas.models import Document, DocumentType
from features.documents import service
from core.database import get_db

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

@router.post("/{project_id}", response_model=Document)
async def upload_document(
    project_id: str,
    file: UploadFile = File(...),
    doc_type: DocumentType = Form(...),
    db: Session = Depends(get_db)
):
    try:
        return await service.upload_document(db, project_id, file, doc_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{project_id}", response_model=List[Document])
async def list_documents(project_id: str, db: Session = Depends(get_db)):
    return service.list_documents(db, project_id)
