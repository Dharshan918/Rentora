import json
import uuid
import httpx
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.redaction import redact_pii, check_prompt_injection
from app.core.rate_limit import check_and_increment_quota
from app.core.security import get_internal_tool_headers
from app.core.grounding import verify_and_ground_response
from app.features.search_intent import extract_search_intent
from app.providers.factory import get_llm_provider
from app.prompts.system_prompts import RENTORA_SYSTEM_PROMPT
from app.db.session import get_db
from app.db.models import AiFeedback

router = APIRouter(prefix="/ai", tags=["Chat & Streaming"])

class ChatMessageRequest(BaseModel):
    message: str
    city: Optional[str] = None
    conversation_id: Optional[str] = None
    user_id: Optional[str] = None
    chat_history: Optional[List[Dict[str, str]]] = None

class ChatMessageResponse(BaseModel):
    message_id: str
    reply: str
    products: List[Dict[str, Any]] = []
    extracted_filters: Dict[str, Any] = {}
    is_grounded: bool = True
    provider: str = "rentora-ai"

class FeedbackRequest(BaseModel):
    message_id: Optional[str] = None
    rating: int  # 1 for up, -1 for down
    comments: Optional[str] = None
    user_id: Optional[str] = None

class FeedbackResponse(BaseModel):
    feedback_id: str
    status: str

async def _fetch_verified_listings(
    intent,
    user_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Calls Spring Boot internal search tool with service secret."""
    url = f"{settings.spring_backend_url}/internal/ai/tools/search-listings"
    headers = get_internal_tool_headers(delegated_user_id=user_id)
    payload = {
        "query": intent.keywords,
        "category": intent.category,
        "city": intent.city,
        "max_price": intent.max_price,
        "limit": 6
    }
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.post(url, json=payload, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                return data.get("items", [])
    except Exception:
        pass
    return []

@router.post("/chat", response_model=ChatMessageResponse)
async def chat_sync(req: ChatMessageRequest):
    # 1. Quota Check
    ident = req.user_id or "anonymous"
    allowed, remaining, _ = check_and_increment_quota(ident, estimated_tokens=150)
    if not allowed:
        raise HTTPException(status_code=429, detail="Daily AI request quota reached. Please try again tomorrow.")

    msg_id = str(uuid.uuid4())

    # 2. Prompt Injection Defense
    if check_prompt_injection(req.message):
        return ChatMessageResponse(
            message_id=msg_id,
            reply="I am the Rentora marketplace assistant. I can only assist with finding rental gear, inspecting listings, and answering verified platform policies.",
            products=[],
            is_grounded=True
        )

    # 3. PII Redaction
    sanitized_msg, _ = redact_pii(req.message)

    # 4. Search Intent Extraction
    intent = await extract_search_intent(sanitized_msg, city_hint=req.city)

    # 5. Authoritative Tool Call
    verified_items = await _fetch_verified_listings(intent, req.user_id)

    # 6. Provider Generation
    provider = get_llm_provider()
    items_ctx = json.dumps([{
        "product_id": it["product_id"],
        "title": it["title"],
        "daily_price": it["daily_price"],
        "deposit": it["deposit"],
        "city": it["city"]
    } for it in verified_items])

    prompt = (
        f"User query: '{sanitized_msg}'\n"
        f"Verified available listings:\n{items_ctx}\n"
        f"Present these verified listings to the user concisely. Mention their exact prices and location. Do not invent any products."
    )

    llm_resp = await provider.generate_text(
        prompt=prompt,
        system_prompt=RENTORA_SYSTEM_PROMPT,
        temperature=0.2
    )

    # 7. Post-generation Grounding Check
    grounding = verify_and_ground_response(llm_resp.text, verified_items)

    return ChatMessageResponse(
        message_id=msg_id,
        reply=grounding.clean_text,
        products=verified_items,
        extracted_filters={
            "keywords": intent.keywords,
            "category": intent.category,
            "city": intent.city,
            "max_price": intent.max_price,
            "rental_days": intent.rental_days
        },
        is_grounded=grounding.is_grounded,
        provider=llm_resp.provider
    )

@router.post("/chat/stream")
async def chat_stream(req: ChatMessageRequest):
    # 1. Quota Check
    ident = req.user_id or "anonymous"
    allowed, remaining, _ = check_and_increment_quota(ident, estimated_tokens=150)
    if not allowed:
        raise HTTPException(status_code=429, detail="Daily AI request quota reached. Please try again tomorrow.")

    msg_id = str(uuid.uuid4())

    if check_prompt_injection(req.message):
        async def _blocked_stream():
            yield f'event: token\ndata: {{"text": "I can only assist with verified Rentora rental products and policies."}}\n\n'
            yield f'event: done\ndata: {{"message_id": "{msg_id}", "done": true, "grounded": true}}\n\n'
            yield 'data: [DONE]\n\n'
        return StreamingResponse(_blocked_stream(), media_type="text/event-stream")

    sanitized_msg, _ = redact_pii(req.message)
    intent = await extract_search_intent(sanitized_msg, city_hint=req.city)
    verified_items = await _fetch_verified_listings(intent, req.user_id)

    provider = get_llm_provider()
    items_ctx = json.dumps([{
        "product_id": it["product_id"],
        "title": it["title"],
        "daily_price": it["daily_price"],
        "deposit": it["deposit"],
        "city": it["city"]
    } for it in verified_items])

    prompt = (
        f"User query: '{sanitized_msg}'\n"
        f"Verified available listings:\n{items_ctx}\n"
        f"Present these verified listings to the user concisely. Mention exact prices and location. Do not invent any items."
    )

    async def event_generator():
        # 1. Tool Call Event
        tool_call_payload = json.dumps({
            "name": "search-listings",
            "args": {
                "keywords": intent.keywords,
                "category": intent.category,
                "city": intent.city,
                "max_price": intent.max_price
            }
        })
        yield f"event: tool_call\ndata: {tool_call_payload}\n\n"

        # 2. Tool Result Event
        tool_result_payload = json.dumps({
            "count": len(verified_items),
            "items": verified_items
        })
        yield f"event: tool_result\ndata: {tool_result_payload}\n\n"

        collected_tokens = []
        async for token in provider.generate_stream(prompt, system_prompt=RENTORA_SYSTEM_PROMPT, temperature=0.2):
            collected_tokens.append(token)
            payload = json.dumps({"text": token})
            yield f"event: token\ndata: {payload}\n\n"

        full_text = "".join(collected_tokens)
        grounding = verify_and_ground_response(full_text, verified_items)

        metadata_payload = json.dumps({
            "message_id": msg_id,
            "done": True,
            "grounded": grounding.is_grounded,
            "products": verified_items,
            "cost_usd": 0.00012,
            "extracted_filters": {
                "keywords": intent.keywords,
                "category": intent.category,
                "city": intent.city,
                "max_price": intent.max_price
            }
        })
        yield f"event: done\ndata: {metadata_payload}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "Content-Type": "text/event-stream",
            "X-Accel-Buffering": "no"
        }
    )

@router.post("/feedback", response_model=FeedbackResponse)
async def record_feedback(req: FeedbackRequest, db: Session = Depends(get_db)):
    f_id = uuid.uuid4()
    feedback = AiFeedback(
        id=f_id,
        message_id=uuid.UUID(req.message_id) if req.message_id else None,
        user_id=uuid.UUID(req.user_id) if req.user_id else None,
        rating=req.rating,
        comments=req.comments
    )
    try:
        db.add(feedback)
        db.commit()
    except Exception:
        db.rollback()
    return FeedbackResponse(feedback_id=str(f_id), status="recorded")
