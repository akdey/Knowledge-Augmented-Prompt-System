from typing import List, Dict, Any, Optional
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough, RunnableParallel
from langchain_core.output_parsers import StrOutputParser
import numpy as np
import json
from shared.schemas.models import DocumentType, DBDocumentChunk, DBDocument
from core.config import settings
from core.database import SessionLocal

def get_similarity_search(project_id: str, query: str, k: int = 4, filter_type: Optional[str] = None):
    """Perform similarity search using NumPy and SQLite."""
    embeddings = OpenAIEmbeddings()
    query_vector = np.array(embeddings.embed_query(query))
    
    db = SessionLocal()
    try:
        # Query all chunks for this project
        query_obj = db.query(DBDocumentChunk).join(DBDocument).filter(DBDocument.project_id == project_id)
        if filter_type:
            query_obj = query_obj.filter(DBDocument.doc_type == filter_type)
            
        chunks = query_obj.all()
        
        if not chunks:
            return []
            
        # Calculate cosine similarity
        results = []
        for chunk in chunks:
            try:
                chunk_vector = np.array(json.loads(chunk.vector_json))
                # Cosine similarity: (A . B) / (||A|| * ||B||)
                dot_product = np.dot(query_vector, chunk_vector)
                norm_a = np.linalg.norm(query_vector)
                norm_b = np.linalg.norm(chunk_vector)
                score = dot_product / (norm_a * norm_b) if (norm_a * norm_b) > 0 else 0
                
                results.append({
                    "content": chunk.content,
                    "score": float(score),
                    "metadata": json.loads(chunk.metadata_json) if chunk.metadata_json else {}
                })
            except Exception:
                continue
            
        # Sort and limit
        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:k]
    finally:
        db.close()

def run_standard_rag(project_id: str, query: str) -> Dict[str, Any]:
    """Execute standard RAG for a given query and project."""
    relevant_chunks = get_similarity_search(project_id, query, k=4)
    context = "\n\n".join([c["content"] for c in relevant_chunks])
    
    template = """
    You are an AI assistant helping a developer. Use the following project context to answer the question.
    If the context doesn't contain enough information, say so.
    
    Context:
    {context}
    
    Question: {question}
    
    Answer:
    """
    prompt = ChatPromptTemplate.from_template(template)
    model = ChatOpenAI(model=settings.DEFAULT_LLM_MODEL)
    
    chain = (
        prompt
        | model
        | StrOutputParser()
    )
    
    answer = chain.invoke({"context": context, "question": query})
    
    return {
        "answer": answer,
        "chunks": relevant_chunks
    }

def run_lensed_rag(project_id: str, query: str, lens: Optional[DocumentType] = None) -> Dict[str, Any]:
    """
    Execute RAG with a specific 'Lens' (context prioritization).
    If lens is provided, it filters strictly for that document type.
    """
    # Customize prompt based on lens
    if lens == DocumentType.GOVERNANCE:
        role = "Compliance & Security Auditor"
        instruction = "Strictly enforce the following rules and security policies."
    elif lens == DocumentType.ARCHITECTURE:
        role = "System Architect"
        instruction = "Ensure the suggestion aligns with the established system design and data models."
    elif lens == DocumentType.UI_UX:
        role = "UI/UX Designer"
        instruction = "Focus on design consistency, typography, and premium user experience."
    else:
        role = "Senior Software Engineer"
        instruction = "Use the context below to provide a project-accurate implementation."

    template = f"""
    You are a {{role}}. {{instruction}}
    
    Context:
    {{context}}
    
    Developer Prompt: {{question}}
    
    Response:
    """
    
    # Fill role/instruction immediately to avoid double-brace confusion in from_template
    formatted_template = template.replace("{role}", role).replace("{instruction}", instruction)
    
    prompt = ChatPromptTemplate.from_template(formatted_template)
    model = ChatOpenAI(model=settings.DEFAULT_LLM_MODEL)
    
    # For specialized lenses, we might want higher 'k'
    k = 6 if lens in [DocumentType.ARCHITECTURE, DocumentType.GOVERNANCE] else 4
    
    relevant_chunks = get_similarity_search(project_id, query, k=k, filter_type=lens.value if lens else None)
    context = "\n\n".join([c["content"] for c in relevant_chunks])
    
    chain = (
        prompt
        | model
        | StrOutputParser()
    )
    
    answer = chain.invoke({"context": context, "question": query})
    
    # Map key to 'answer' or 'enhanced_prompt' based on typical UI usage
    result_key = "enhanced_prompt" if lens else "answer"
    
    return {
        result_key: answer,
        "chunks": relevant_chunks
    }
