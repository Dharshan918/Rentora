from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from adapters.gemini_adapter import GeminiAdapter

router = APIRouter(prefix="/ai", tags=["Conversational Search"])
adapter = GeminiAdapter()

class SearchIntentRequest(BaseModel):
    query: str = Field(..., description="Conversational renter search query")
    chat_history: Optional[List[Dict[str, str]]] = Field(default=[], description="Previous conversation turns")
    location_context: Optional[Dict[str, Any]] = Field(default=None, description="Renter's selected or inferred location")

class SearchIntentResponse(BaseModel):
    keyword: Optional[str] = ""
    category_slug: Optional[str] = None
    max_price: Optional[float] = None
    city: Optional[str] = None
    conversational_reply: str
    provider: str

@router.post("/chat-search", response_model=SearchIntentResponse)
def extract_search_intent(req: SearchIntentRequest):
    result = adapter.extract_search_intent(
        query=req.query,
        chat_history=req.chat_history,
        location_context=req.location_context
    )
    return result
