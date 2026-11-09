from typing import Optional, List, Dict, Any
from fastapi import APIRouter
from pydantic import BaseModel, Field
from app.features.listing_intelligence import generate_smart_listing_draft, evaluate_listing_quality
from app.features.pricing_suggest import suggest_pricing

router = APIRouter(tags=["Listing Intelligence & Pricing"])

class SmartListingDraftRequest(BaseModel):
    notes: str = Field(..., description="Unstructured notes or bullet points describing the item")
    category_hint: Optional[str] = None
    images: Optional[List[str]] = None
    city: Optional[str] = "Bangalore"

class PriceSuggestRequest(BaseModel):
    category_slug: Optional[str] = "electronics"
    condition: Optional[str] = "GOOD"
    replacement_value: Optional[float] = None
    city: Optional[str] = "Bangalore"

class QualityScoreRequest(BaseModel):
    title: str
    description: str
    daily_price: float
    deposit: float
    rental_terms: Optional[str] = None
    images_count: Optional[int] = 0

@router.post("/listing/draft")
@router.post("/ai/listing/draft")
@router.post("/api/v1/listing/draft")
def get_listing_draft(req: SmartListingDraftRequest):
    return generate_smart_listing_draft(
        notes=req.notes,
        category_hint=req.category_hint,
        images=req.images,
        city=req.city
    )

@router.post("/pricing/suggest")
@router.post("/ai/pricing/suggest")
@router.post("/api/v1/pricing/suggest")
def get_pricing_suggestion(req: PriceSuggestRequest):
    return suggest_pricing(
        category_slug=req.category_slug,
        condition=req.condition,
        replacement_value=req.replacement_value,
        city=req.city
    )

@router.post("/listing/quality-score")
@router.post("/ai/listing/quality-score")
@router.post("/api/v1/listing/quality-score")
def get_quality_score(req: QualityScoreRequest):
    return evaluate_listing_quality(
        title=req.title,
        description=req.description,
        daily_price=req.daily_price,
        deposit=req.deposit,
        rental_terms=req.rental_terms,
        images_count=req.images_count or 0
    )
