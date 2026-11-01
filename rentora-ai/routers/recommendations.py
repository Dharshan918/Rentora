from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from adapters.gemini_adapter import GeminiAdapter

router = APIRouter(prefix="/ai", tags=["Recommendations"])
adapter = GeminiAdapter()

class RecommendationRequest(BaseModel):
    user_context: Dict[str, Any] = Field(default={}, description="User context (viewed categories, city, etc.)")
    candidates: List[Dict[str, Any]] = Field(default=[], description="Available candidate active products")

class RecommendationResponse(BaseModel):
    recommended_product_ids: List[str]
    count: int

@router.post("/recommendations", response_model=RecommendationResponse)
def get_recommendations(req: RecommendationRequest):
    ids = adapter.generate_recommendations(
        user_context=req.user_context,
        candidates=req.candidates
    )
    return {
        "recommended_product_ids": ids,
        "count": len(ids)
    }
