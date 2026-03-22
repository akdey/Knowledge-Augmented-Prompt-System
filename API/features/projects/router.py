from fastapi import APIRouter, HTTPException, Depends
from typing import List
from sqlalchemy.orm import Session
from shared.schemas.models import Project, ProjectCreate
from features.projects import service
from core.database import get_db

router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)

@router.get("/", response_model=List[Project])
async def list_projects(db: Session = Depends(get_db)):
    return service.list_projects(db)

@router.post("/", response_model=Project)
async def create_project(project_in: ProjectCreate, db: Session = Depends(get_db)):
    return service.create_project(db, project_in)

@router.get("/{project_id}", response_model=Project)
async def get_project(project_id: str, db: Session = Depends(get_db)):
    project = service.get_project(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.delete("/{project_id}")
async def delete_project(project_id: str, db: Session = Depends(get_db)):
    success = service.delete_project(db, project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}
