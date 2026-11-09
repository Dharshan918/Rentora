import uuid
import httpx
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional
from app.core.config import settings

def create_booking_proposal(
    user_id: Optional[str],
    conversation_id: Optional[str],
    product_id: str,
    product_title: str,
    start_date: str,
    end_date: str,
    total_amount: float,
    deposit_amount: float,
    coupon_code: Optional[str] = None,
    currency: str = "INR"
) -> Dict[str, Any]:
    """
    Constructs a validated booking proposal object with 15-minute expiration window.
    """
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=15)
    proposal_id = str(uuid.uuid4())

    payload = {
        "product_id": product_id,
        "product_title": product_title,
        "start_date": start_date,
        "end_date": end_date,
        "total_amount": total_amount,
        "deposit_amount": deposit_amount,
        "coupon_code": coupon_code,
        "currency": currency,
        "summary": f"Booking for {product_title} from {start_date} to {end_date}. Total: ₹{total_amount} (Deposit: ₹{deposit_amount})."
    }

    return {
        "id": proposal_id,
        "proposal_id": proposal_id,
        "user_id": user_id,
        "conversation_id": conversation_id,
        "proposal_type": "BOOKING",
        "status": "PENDING",
        "payload": payload,
        "expires_at": expires_at.isoformat(),
        "created_at": now.isoformat()
    }

async def persist_proposal_to_spring(proposal: Dict[str, Any]) -> bool:
    """Sends the proposal to Spring Boot /api/v1/ai/proposals to persist in PostgreSQL."""
    url = f"{settings.spring_backend_url}/api/v1/ai/proposals"
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.post(url, json=proposal)
            return resp.status_code in (200, 201)
    except Exception:
        return False
