from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from features.orchestration import service
from core.database import get_db
from shared.schemas.models import EnhanceResponse

router = APIRouter(
    prefix="/enhance",
    tags=["Enhancement Engine"]
)

@router.get("/", response_model=EnhanceResponse)
async def enhance_prompt(
    project_id: str = Query(..., description="The project ID to retrieve context from"),
    query: str = Query(..., description="The developer prompt to enhance"),
    strategy: str = Query("standard", description="The RAG strategy to use (standard, governance, architecture)"),
    db: Session = Depends(get_db)
):
    try:
        # We pass db even if currently unused in service, for future context lookup
        return service.enhance_prompt(project_id, query, strategy)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
