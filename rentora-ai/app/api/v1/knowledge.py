from typing import Optional, Dict, Any
from fastapi import APIRouter
from pydantic import BaseModel, Field
from app.knowledge.studio import check_policy_conflict

router = APIRouter(tags=["Knowledge Studio & Conflict Detection"])

class PolicyConflictCheckRequest(BaseModel):
    title: str = Field(..., description="Title of proposed policy or rental term")
    content: str = Field(..., description="Full text of proposed policy or terms")
    category: Optional[str] = "POLICY"

@router.post("/knowledge/conflict-check")
@router.post("/ai/knowledge/conflict-check")
@router.post("/api/v1/knowledge/conflict-check")
def check_conflict(req: PolicyConflictCheckRequest):
    return check_policy_conflict(
        title=req.title,
        content=req.content,
        category=req.category or "POLICY"
    )
