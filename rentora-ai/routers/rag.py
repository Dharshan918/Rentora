from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from adapters.gemini_adapter import GeminiAdapter

router = APIRouter(prefix="/ai", tags=["Policy RAG"])
adapter = GeminiAdapter()

class RagChunkInput(BaseModel):
    chunk_id: Optional[str] = None
    section_title: str
    chunk_text: str
    citation_reference: str

class RagQueryRequest(BaseModel):
    question: str = Field(..., description="User question about rental policies or terms")
    context_chunks: List[RagChunkInput] = Field(default=[], description="Retrieved policy chunks from database")

class RagQueryResponse(BaseModel):
    answer: str
    citations: List[str]
    abstain: bool
    provider: str

@router.post("/rag/query", response_model=RagQueryResponse)
def query_policy_rag(req: RagQueryRequest):
    chunks = [c.model_dump() for c in req.context_chunks]
    result = adapter.rag_query(
        question=req.question,
        context_chunks=chunks
    )
    return result
