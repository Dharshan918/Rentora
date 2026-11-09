from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.rag.pipeline import answer_policy_rag

router = APIRouter(tags=["Policy RAG"])

class RagChunkInput(BaseModel):
    chunk_id: Optional[str] = None
    section_title: Optional[str] = None
    chunk_text: Optional[str] = None
    content: Optional[str] = None
    citation_reference: Optional[str] = None

class RagQueryRequest(BaseModel):
    question: str = Field(..., description="User question about rental policies or terms")
    category_hint: Optional[str] = None
    context_chunks: Optional[List[Dict[str, Any]]] = None
    chunks: Optional[List[Dict[str, Any]]] = None  # Backward compatibility with Spring Boot payload

class RagQueryResponse(BaseModel):
    answer: str
    citations: List[str] = []
    abstain: bool = False
    provider: str = "rentora-rag"
    trace_id: Optional[str] = None

@router.post("/rag/query", response_model=RagQueryResponse)
@router.post("/ai/rag/query", response_model=RagQueryResponse)
@router.post("/api/v1/rag/query", response_model=RagQueryResponse)
async def query_rag_endpoint(req: RagQueryRequest, db: Session = Depends(get_db)):
    # Support both context_chunks and chunks for cross-compatibility
    chunks = req.context_chunks or req.chunks or []
    result = await answer_policy_rag(
        question=req.question,
        category_hint=req.category_hint,
        context_chunks=chunks,
        db=db
    )
    return RagQueryResponse(
        answer=result["answer"],
        citations=result["citations"],
        abstain=result["abstain"],
        provider=result["provider"],
        trace_id=result.get("trace_id")
    )
