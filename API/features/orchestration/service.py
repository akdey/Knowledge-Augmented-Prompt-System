from typing import Optional, Dict, Any
from features.orchestration import strategies
from shared.schemas.models import DocumentType

def enhance_prompt(
    project_id: str, 
    query: str, 
    strategy_type: str = "standard"
) -> Dict[str, Any]:
    """Enhance a developer query with project context using specialized lenses."""
    if strategy_type == "governance":
        return strategies.run_lensed_rag(
            project_id=project_id, 
            query=query, 
            lens=DocumentType.GOVERNANCE
        )
    elif strategy_type == "architecture":
        return strategies.run_lensed_rag(
            project_id=project_id, 
            query=query, 
            lens=DocumentType.ARCHITECTURE
        )
    elif strategy_type == "ui_ux":
        return strategies.run_lensed_rag(
            project_id=project_id, 
            query=query, 
            lens=DocumentType.UI_UX
        )
    elif strategy_type == "business":
        return strategies.run_lensed_rag(
            project_id=project_id, 
            query=query, 
            lens=DocumentType.BUSINESS
        )
    else:
        # Default to standard Vector RAG (no lens)
        return strategies.run_standard_rag(project_id=project_id, query=query)
