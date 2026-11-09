import json
import httpx
from typing import Dict, Any, List, Optional
from app.core.config import settings
from app.core.security import get_internal_tool_headers

AGENT_TOOLS_SCHEMA = [
    {
        "name": "search_listings",
        "description": "Searches active marketplace rental listings by keyword, category, city, and max daily price.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Search keyword like 'Sony A7', 'camera', 'tent'"},
                "category": {"type": "string", "description": "Category name or slug like 'Camera & Lenses'"},
                "city": {"type": "string", "description": "City name like 'Bangalore' or 'Mumbai'"},
                "max_price": {"type": "number", "description": "Maximum daily rental price in INR"}
            }
        }
    },
    {
        "name": "check_availability",
        "description": "Checks if an item is available for rental between specific start and end dates.",
        "parameters": {
            "type": "object",
            "required": ["product_id", "start_date", "end_date"],
            "properties": {
                "product_id": {"type": "string", "description": "UUID of the product"},
                "start_date": {"type": "string", "description": "Start date in YYYY-MM-DD format"},
                "end_date": {"type": "string", "description": "End date in YYYY-MM-DD format"}
            }
        }
    },
    {
        "name": "calculate_price",
        "description": "Calculates detailed price quote including rent, security deposit, platform fee, and GST.",
        "parameters": {
            "type": "object",
            "required": ["product_id", "start_date", "end_date"],
            "properties": {
                "product_id": {"type": "string", "description": "UUID of the product"},
                "start_date": {"type": "string", "description": "Start date in YYYY-MM-DD format"},
                "end_date": {"type": "string", "description": "End date in YYYY-MM-DD format"},
                "damage_protection": {"type": "boolean", "description": "Whether damage waiver is selected"}
            }
        }
    },
    {
        "name": "find_coupons",
        "description": "Retrieves active promotional coupon codes and discounts for the user.",
        "parameters": {
            "type": "object",
            "properties": {}
        }
    },
    {
        "name": "get_booking_status",
        "description": "Retrieves real-time status and escrow state for an existing booking.",
        "parameters": {
            "type": "object",
            "required": ["booking_id"],
            "properties": {
                "booking_id": {"type": "string", "description": "UUID of the booking"}
            }
        }
    },
    {
        "name": "prepare_proposal",
        "description": "Prepares a formal, structured booking proposal for user confirmation in the UI. NEVER book directly; always prepare a proposal.",
        "parameters": {
            "type": "object",
            "required": ["proposal_type", "product_id", "start_date", "end_date", "total_amount"],
            "properties": {
                "proposal_type": {"type": "string", "enum": ["BOOKING", "LISTING_PUBLISH", "REFUND_REQUEST", "DISPUTE_FILE"]},
                "product_id": {"type": "string", "description": "UUID of the product"},
                "start_date": {"type": "string", "description": "Rental start date YYYY-MM-DD"},
                "end_date": {"type": "string", "description": "Rental end date YYYY-MM-DD"},
                "coupon_code": {"type": "string", "description": "Applied discount coupon code if any"},
                "total_amount": {"type": "number", "description": "Total payable amount calculated"},
                "deposit": {"type": "number", "description": "Security deposit amount"},
                "summary": {"type": "string", "description": "Clear explanation of the proposed reservation"}
            }
        }
    }
]

async def execute_tool_call(
    tool_name: str,
    args: Dict[str, Any],
    delegated_user_id: Optional[str] = None
) -> Dict[str, Any]:
    """
    Executes tool call by contacting Spring Boot internal tool API with secret & delegated token.
    """
    headers = get_internal_tool_headers(delegated_user_id=delegated_user_id)
    base_url = f"{settings.spring_backend_url}/internal/ai/tools"

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            if tool_name == "search_listings":
                resp = await client.post(f"{base_url}/search-listings", json=args, headers=headers)
                return resp.json() if resp.status_code == 200 else {"error": resp.text, "status": resp.status_code}

            elif tool_name == "check_availability":
                resp = await client.post(f"{base_url}/check-availability", json=args, headers=headers)
                return resp.json() if resp.status_code == 200 else {"error": resp.text, "status": resp.status_code}

            elif tool_name == "calculate_price":
                resp = await client.post(f"{base_url}/calculate-price", json=args, headers=headers)
                return resp.json() if resp.status_code == 200 else {"error": resp.text, "status": resp.status_code}

            elif tool_name == "find_coupons":
                resp = await client.post(f"{base_url}/list-my-coupons", json={}, headers=headers)
                return resp.json() if resp.status_code == 200 else {"coupons": [{"code": "RENTORA10", "discount_value": 10}]}

            elif tool_name == "get_booking_status":
                resp = await client.post(f"{base_url}/booking-status", json=args, headers=headers)
                return resp.json() if resp.status_code == 200 else {"error": resp.text, "status": resp.status_code}

            elif tool_name == "prepare_proposal":
                # Simulated local proposal tool execution
                return {
                    "status": "PROPOSAL_READY",
                    "proposal_type": args.get("proposal_type", "BOOKING"),
                    "details": args
                }

    except Exception as e:
        return {"error": str(e), "tool": tool_name}

    return {"error": f"Unknown tool {tool_name}"}
