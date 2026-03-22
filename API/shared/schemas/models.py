from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Float, ForeignKey, Integer
from sqlalchemy.orm import relationship
from core.database import Base

class DocumentType(str, Enum):
    BUSINESS = "business"
    ARCHITECTURE = "architecture"
    UI_UX = "ui_ux"
    GOVERNANCE = "governance"

# SQLAlchemy Models
class DBProject(Base):
    __tablename__ = "projects"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    model_id = Column(String, default="gpt-4o")
    created_at = Column(DateTime, default=datetime.utcnow)
    context_health = Column(Float, default=0.0)
    
    documents = relationship("DBDocument", back_populates="project", cascade="all, delete-orphan")

class DBDocument(Base):
    __tablename__ = "documents"
    
    id = Column(String, primary_key=True, index=True)
    filename = Column(String)
    doc_type = Column(String) # Store enum as string
    project_id = Column(String, ForeignKey("projects.id"))
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    size_bytes = Column(Integer)
    content_hash = Column(String)
    status = Column(String, default="processed")
    
    project = relationship("DBProject", back_populates="documents")
    chunks = relationship("DBDocumentChunk", back_populates="document", cascade="all, delete-orphan")

class DBDocumentChunk(Base):
    __tablename__ = "document_chunks"
    
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(String, ForeignKey("documents.id"))
    content = Column(String)
    vector_json = Column(String) # Stores the 1536-dim embedding as a JSON list string
    metadata_json = Column(String) # Stores chunk-specific metadata
    
    document = relationship("DBDocument", back_populates="chunks")

# Pydantic Schemas (API)
class ProjectBase(BaseModel):
    name: str = Field(..., example="Alpha-Stream")
    description: Optional[str] = Field(None, example="Main streaming product")
    model_id: str = Field("gpt-4o", example="gpt-4o")

class ProjectCreate(ProjectBase):
    pass

class Project(ProjectBase):
    id: str
    created_at: datetime
    context_health: float = 0.0
    
    class Config:
        from_attributes = True

class DocumentBase(BaseModel):
    filename: str
    doc_type: DocumentType
    project_id: str

class Document(DocumentBase):
    id: str
    uploaded_at: datetime
    size_bytes: int
    content_hash: str
    status: str = "processed"
    
    class Config:
        from_attributes = True

# Orchestration Schemas
class TraceChunk(BaseModel):
    content: str
    score: float
    metadata: Dict[str, Any]

class EnhanceResponse(BaseModel):
    answer: Optional[str] = None
    enhanced_prompt: Optional[str] = None
    chunks: Optional[List[TraceChunk]] = None
    enforced_rules: Optional[List[TraceChunk]] = None
