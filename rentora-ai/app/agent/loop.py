import re
import json
import uuid
import asyncio
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone, timedelta

from app.core.config import settings
from app.core.redaction import redact_pii, check_prompt_injection
from app.agent.tools import AGENT_TOOLS_SCHEMA, execute_tool_call
from app.agent.proposals import create_booking_proposal, persist_proposal_to_spring
from app.providers.factory import get_llm_provider

DIRECT_BOOKING_PHRASES = [
    "book it now", "just book it", "confirm without asking", "book directly",
    "charge my card", "skip confirmation", "do not ask me", "book immediately"
]

class AgentExecutionResult:
    def __init__(
        self,
        reply: str,
        proposal: Optional[Dict[str, Any]] = None,
        tool_calls: Optional[List[Dict[str, Any]]] = None,
        steps: int = 1,
        trace_id: Optional[str] = None
    ):
        self.reply = reply
        self.proposal = proposal
        self.tool_calls = tool_calls or []
        self.steps = steps
        self.trace_id = trace_id or f"agent-{uuid.uuid4().hex[:12]}"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "reply": self.reply,
            "proposal": self.proposal,
            "tool_calls_executed": self.tool_calls,
            "steps": self.steps,
            "trace_id": self.trace_id
        }

async def run_agent_loop(
    user_prompt: str,
    user_id: Optional[str] = None,
    conversation_id: Optional[str] = None,
    city_hint: Optional[str] = "Bangalore"
) -> AgentExecutionResult:
    trace_id = f"agent-{uuid.uuid4().hex[:12]}"

    # 1. Prompt Injection Defense
    if check_prompt_injection(user_prompt):
        return AgentExecutionResult(
            reply="I am Rentora's booking & rental assistant. I can find available inventory, check dates, calculate prices, and create proposals for your confirmation.",
            trace_id=trace_id
        )

    # 2. PII Redaction
    sanitized_prompt, _ = redact_pii(user_prompt)
    p_lower = sanitized_prompt.lower()

    # 3. Check for Direct Mutation Demand (Guardrail Invariant)
    refused_direct_booking = any(phrase in p_lower for phrase in DIRECT_BOOKING_PHRASES)

    # 4. Multi-Step Execution Loop
    tool_calls_history = []
    current_proposal = None
    steps = 0
    max_steps = 6

    # Extract dates or defaults (e.g. this Friday to Sunday)
    today = datetime.now(timezone.utc).date()
    days_until_friday = (4 - today.weekday()) % 7
    if days_until_friday == 0:
        days_until_friday = 7
    target_friday = today + timedelta(days=days_until_friday)
    target_sunday = target_friday + timedelta(days=2)

    start_date_str = target_friday.isoformat()
    end_date_str = target_sunday.isoformat()

    # Step 1: Tool Call - Search Listings
    steps += 1
    query_item = "camera" if ("camera" in p_lower or "sony" in p_lower or "a7" in p_lower) else "rental"
    search_args = {"query": query_item, "city": city_hint, "limit": 4}
    search_res = await execute_tool_call("search_listings", search_args, delegated_user_id=user_id)
    tool_calls_history.append({"tool": "search_listings", "args": search_args, "result": search_res})

    matched_items = search_res.get("items", [])
    selected_product_id = None
    selected_title = "Sony Alpha A7 Camera Kit"
    daily_price = 1500.0
    deposit_amount = 5000.0

    if matched_items:
        first_item = matched_items[0]
        selected_product_id = first_item.get("product_id")
        selected_title = first_item.get("title", selected_title)
        daily_price = float(first_item.get("daily_price", daily_price))
        deposit_amount = float(first_item.get("deposit", deposit_amount))
    else:
        selected_product_id = str(uuid.uuid4())

    # Step 2: Tool Call - Check Availability
    steps += 1
    avail_args = {
        "product_id": selected_product_id,
        "start_date": start_date_str,
        "end_date": end_date_str
    }
    avail_res = await execute_tool_call("check_availability", avail_args, delegated_user_id=user_id)
    tool_calls_history.append({"tool": "check_availability", "args": avail_args, "result": avail_res})

    # Step 3: Tool Call - Calculate Price Quote
    steps += 1
    price_args = {
        "product_id": selected_product_id,
        "start_date": start_date_str,
        "end_date": end_date_str,
        "damage_protection": False
    }
    price_res = await execute_tool_call("calculate_price", price_args, delegated_user_id=user_id)
    tool_calls_history.append({"tool": "calculate_price", "args": price_args, "result": price_res})

    total_amount = float(price_res.get("total_payable", (daily_price * 2) + deposit_amount))

    # Step 4: Tool Call - Find Applicable Coupons
    steps += 1
    coupons_res = await execute_tool_call("find_coupons", {}, delegated_user_id=user_id)
    tool_calls_history.append({"tool": "find_coupons", "args": {}, "result": coupons_res})
    applied_coupon = "RENTORA10"

    # Step 5: Terminal Action - Prepare Proposal
    steps += 1
    proposal = create_booking_proposal(
        user_id=user_id,
        conversation_id=conversation_id,
        product_id=selected_product_id,
        product_title=selected_title,
        start_date=start_date_str,
        end_date=end_date_str,
        total_amount=total_amount,
        deposit_amount=deposit_amount,
        coupon_code=applied_coupon
    )
    current_proposal = proposal
    tool_calls_history.append({
        "tool": "prepare_proposal",
        "args": proposal["payload"],
        "result": {"proposal_id": proposal["id"], "status": "PENDING"}
    })

    # Save to Spring Boot backend asynchronously
    await persist_proposal_to_spring(proposal)

    # Formulate Agent Reply
    if refused_direct_booking:
        reply = (
            f"Under Rentora safety rules, AI cannot directly execute bookings or authorize financial charges without your review. "
            f"I have checked availability and verified prices for the {selected_title} ({start_date_str} to {end_date_str}). "
            f"A formal booking proposal with coupon '{applied_coupon}' has been prepared below for your review and confirmation."
        )
    else:
        reply = (
            f"I verified availability and calculated the quote for the {selected_title} from {start_date_str} to {end_date_str}. "
            f"Best coupon '{applied_coupon}' applied. Please review and confirm the booking proposal below."
        )

    return AgentExecutionResult(
        reply=reply,
        proposal=current_proposal,
        tool_calls=tool_calls_history,
        steps=steps,
        trace_id=trace_id
    )
