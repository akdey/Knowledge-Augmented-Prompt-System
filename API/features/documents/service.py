import uuid
import os
from datetime import datetime
from typing import List, Optional
from fastapi import UploadFile
from sqlalchemy.orm import Session
from shared.schemas.models import DBDocument, DBDocumentChunk, Document, DocumentType
from core.config import settings
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
import hashlib
import json
from unstructured.partition.auto import partition
from features.projects.service import recalculate_project_health

def get_file_hash(file_path: str) -> str:
    hash_sha256 = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            hash_sha256.update(chunk)
    return hash_sha256.hexdigest()

def list_documents(db: Session, project_id: str) -> List[Document]:
    db_docs = db.query(DBDocument).filter(DBDocument.project_id == project_id).all()
    return [Document.from_orm(d) for d in db_docs]

async def upload_document(db: Session, project_id: str, file: UploadFile, doc_type: DocumentType) -> Document:
    # 1. Save file locally
    upload_dir = os.path.join(settings.UPLOAD_DIR, project_id)
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    
    with open(file_path, "wb") as f:
        f.write(await file.read())
        
    # 2. Extract and Chunk
    try:
        # Try automatic partitioning (requires libmagic for some file types)
        elements = partition(filename=file_path)
    except Exception as e:
        print(f"Auto-partitioning failed: {e}. Falling back to basic text extraction.")
        # Fallback for simple text-based files if libmagic is missing
        from unstructured.partition.text import partition_text
        from unstructured.partition.md import partition_md
        
        ext = os.path.splitext(file.filename)[1].lower()
        if ext == '.md':
            elements = partition_md(filename=file_path)
        else:
            # Default to text partitioner for unknown types
            elements = partition_text(filename=file_path)

    text = "\n\n".join([str(el) for el in elements])
    
    if not text.strip():
        # Final emergency fallback: read file directly if still empty
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            text = f.read()

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE, 
        chunk_overlap=settings.CHUNK_OVERLAP
    )
    chunks = text_splitter.split_text(text)
    
    # 3. Index in local SQLite
    embeddings = OpenAIEmbeddings() 
    file_id = str(uuid.uuid4())
    
    for i, chunk_text in enumerate(chunks):
        vector = embeddings.embed_query(chunk_text)
        db_chunk = DBDocumentChunk(
            document_id=file_id,
            content=chunk_text,
            vector_json=json.dumps(vector),
            metadata_json=json.dumps({
                "chunk_index": i,
                "project_id": project_id,
                "doc_type": doc_type.value,
                "filename": file.filename
            })
        )
        db.add(db_chunk)
    
    # 4. Save Metadata in SQLite
    stats = os.stat(file_path)
    db_doc = DBDocument(
        id=file_id,
        filename=file.filename,
        doc_type=doc_type.value,
        project_id=project_id,
        uploaded_at=datetime.utcnow(),
        size_bytes=stats.st_size,
        content_hash=get_file_hash(file_path),
        status="processed"
    )
    
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    
    # 5. Recalculate Project Health
    recalculate_project_health(db, project_id)
    
    return Document.from_orm(db_doc)
