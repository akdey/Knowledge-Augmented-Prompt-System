import uuid
from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session
from shared.schemas.models import DBProject, Project, ProjectCreate, DBDocument, DocumentType

def recalculate_project_health(db: Session, project_id: str) -> float:
    """
    Recalculate the context health score for a project.
    Health = (Number of unique DocumentTypes present) / (Total number of DocumentTypes)
    """
    db_project = db.query(DBProject).filter(DBProject.id == project_id).first()
    if not db_project:
        return 0.0
    
    # Get distinct doc types for this project
    distinct_types = db.query(DBDocument.doc_type).filter(
        DBDocument.project_id == project_id
    ).distinct().all()
    
    present_types = {t[0] for t in distinct_types}
    total_types = len(DocumentType)
    
    health = len(present_types) / total_types if total_types > 0 else 0.0
    
    # Update project
    db_project.context_health = health
    db.commit()
    
    return health

def list_projects(db: Session) -> List[Project]:
    db_projects = db.query(DBProject).all()
    return [Project.from_orm(p) for p in db_projects]

def create_project(db: Session, project_in: ProjectCreate) -> Project:
    project_id = str(uuid.uuid4())
    db_project = DBProject(
        id=project_id,
        name=project_in.name,
        description=project_in.description,
        model_id=project_in.model_id,
        created_at=datetime.utcnow()
    )
    
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    
    return Project.from_orm(db_project)

def get_project(db: Session, project_id: str) -> Optional[Project]:
    db_project = db.query(DBProject).filter(DBProject.id == project_id).first()
    if db_project:
        return Project.from_orm(db_project)
    return None

def delete_project(db: Session, project_id: str) -> bool:
    db_project = db.query(DBProject).filter(DBProject.id == project_id).first()
    if db_project:
        db.delete(db_project)
        db.commit()
        # Optional: Delete Qdrant collection if needed
        return True
    return False
