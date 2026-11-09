import re
from typing import List, Dict, Any, Tuple
from pydantic import BaseModel

UUID_PATTERN = re.compile(
    r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b"
)

PRICE_PATTERN = re.compile(
    r"(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)",
    re.IGNORECASE
)

class GroundingResult(BaseModel):
    is_grounded: bool
    clean_text: str
    unverified_entities: List[str]
    verified_product_ids: List[str]

def verify_and_ground_response(
    generated_text: str,
    verified_items: List[Dict[str, Any]]
) -> GroundingResult:
    """
    Deterministic post-generation grounding checker (SRS §5.2, §11).
    Ensures that every product ID and price in the assistant's answer
    strictly matches an authoritative item returned by Spring Boot in the same turn.
    """
    if not generated_text:
        return GroundingResult(
            is_grounded=True,
            clean_text="",
            unverified_entities=[],
            verified_product_ids=[]
        )

    verified_ids = {str(item.get("product_id") or item.get("productId", "")).lower() for item in verified_items}
    verified_prices = set()
    for item in verified_items:
        for key in ["daily_price", "dailyPrice", "deposit", "total_payable", "total"]:
            if item.get(key) is not None:
                try:
                    val = float(str(item[key]).replace(",", ""))
                    verified_prices.add(round(val))
                except (ValueError, TypeError):
                    pass

    # 1. Check for product IDs (UUIDs) in text
    mentioned_ids = UUID_PATTERN.findall(generated_text)
    unverified = []
    for mid in mentioned_ids:
        if mid.lower() not in verified_ids:
            unverified.append(f"Unverified Product ID: {mid}")

    # 2. Check for prices mentioned in text
    mentioned_prices = PRICE_PATTERN.findall(generated_text)
    for p_str in mentioned_prices:
        try:
            p_val = round(float(p_str.replace(",", "")))
            # If verified_items are non-empty and price is not in verified prices or 0
            if verified_prices and p_val not in verified_prices and p_val > 0:
                # Flag as unverified if not close to any verified price
                if not any(abs(p_val - vp) <= 5 for vp in verified_prices):
                    unverified.append(f"Unverified Price: ₹{p_str}")
        except ValueError:
            pass

    # 3. Decision
    if unverified:
        # LLM attempted to hallucinate an entity not present in verified backend data
        # Strip or replace with authoritative grounded summary
        if verified_items:
            grounded_items_summary = "\n".join([
                f"- **{it.get('title')}**: ₹{it.get('daily_price') or it.get('dailyPrice')}/day (Deposit: ₹{it.get('deposit')}) in {it.get('city')}"
                for it in verified_items[:3]
            ])
            sanitized_text = (
                "Here are verified listings from our marketplace matching your criteria:\n\n"
                + grounded_items_summary
            )
        else:
            sanitized_text = (
                "I searched our marketplace catalog, but no active listings match those exact specifications right now. "
                "You can try adjusting your budget or searching in nearby cities."
            )

        return GroundingResult(
            is_grounded=False,
            clean_text=sanitized_text,
            unverified_entities=unverified,
            verified_product_ids=list(verified_ids)
        )

    return GroundingResult(
        is_grounded=True,
        clean_text=generated_text,
        unverified_entities=[],
        verified_product_ids=list(verified_ids)
    )
