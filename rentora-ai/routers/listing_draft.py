from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Optional, List
from adapters.gemini_adapter import GeminiAdapter

router = APIRouter(prefix="/ai", tags=["AI Listing Draft"])
adapter = GeminiAdapter()

class ListingDraftRequest(BaseModel):
    notes: str = Field(..., description="Rough notes or bullet points describing the item")
    category_hint: Optional[str] = Field(None, description="Optional category hint from owner")
    images: Optional[List[str]] = Field(None, description="Optional image URLs or base64 hints")

class ListingDraftResponse(BaseModel):
    title: str
    description: str
    suggested_category_slug: str
    suggested_condition: str
    suggested_daily_price: float
    suggested_deposit: float
    suggested_rental_terms: str
    ai_confidence: float
    provider: str

@router.post("/listing-draft", response_model=ListingDraftResponse)
def generate_listing_draft(req: ListingDraftRequest):
    result = adapter.generate_listing_draft(
        notes=req.notes,
        category_hint=req.category_hint,
        images=req.images
    )
    return result
