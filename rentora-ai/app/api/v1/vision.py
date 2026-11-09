from typing import Optional, Dict, Any
from fastapi import APIRouter, File, UploadFile, Form
from pydantic import BaseModel, Field

from app.features.vision_search import execute_visual_search
from app.features.condition_inspection import inspect_handover_condition

router = APIRouter(tags=["Multimodal Vision & Inspection"])

class VisionSearchUrlRequest(BaseModel):
    image_url: Optional[str] = None
    filename: Optional[str] = None
    city: Optional[str] = "Bangalore"

class ConditionInspectRequest(BaseModel):
    pre_image_url: Optional[str] = None
    post_image_url: Optional[str] = None
    category_slug: Optional[str] = "photography"
    damage_description_hint: Optional[str] = None

@router.post("/vision/search")
@router.post("/ai/vision/search")
@router.post("/api/v1/vision/search")
async def vision_search_by_url(req: VisionSearchUrlRequest):
    return await execute_visual_search(
        image_url=req.image_url,
        filename=req.filename,
        city=req.city or "Bangalore"
    )

@router.post("/vision/search-upload")
@router.post("/ai/vision/search-upload")
@router.post("/api/v1/vision/search-upload")
async def vision_search_by_upload(
    file: UploadFile = File(...),
    city: Optional[str] = Form("Bangalore")
):
    content = await file.read()
    return await execute_visual_search(
        image_bytes=content,
        filename=file.filename,
        city=city or "Bangalore"
    )

@router.post("/vision/inspect-condition")
@router.post("/ai/vision/inspect-condition")
@router.post("/api/v1/vision/inspect-condition")
def inspect_condition(req: ConditionInspectRequest):
    return inspect_handover_condition(
        pre_image_url=req.pre_image_url,
        post_image_url=req.post_image_url,
        category_slug=req.category_slug or "photography",
        damage_description_hint=req.damage_description_hint
    )
