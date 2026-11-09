import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.agent.tools import AGENT_TOOLS_SCHEMA, execute_tool_call
from app.agent.proposals import create_booking_proposal
from app.agent.loop import run_agent_loop

client = TestClient(app)

def test_agent_tools_schema_definitions():
    assert len(AGENT_TOOLS_SCHEMA) >= 5
    tool_names = [t["name"] for t in AGENT_TOOLS_SCHEMA]
    assert "search_listings" in tool_names
    assert "check_availability" in tool_names
    assert "calculate_price" in tool_names
    assert "find_coupons" in tool_names
    assert "prepare_proposal" in tool_names

def test_create_booking_proposal_structure():
    proposal = create_booking_proposal(
        user_id="11111111-1111-1111-1111-111111111111",
        conversation_id="22222222-2222-2222-2222-222222222222",
        product_id="33333333-3333-3333-3333-333333333333",
        product_title="Sony Alpha 7 IV",
        start_date="2026-11-15",
        end_date="2026-11-17",
        total_amount=3500.0,
        deposit_amount=5000.0,
        coupon_code="RENTORA10"
    )
    assert proposal["proposal_type"] == "BOOKING"
    assert proposal["status"] == "PENDING"
    assert "expires_at" in proposal
    assert proposal["payload"]["total_amount"] == 3500.0
    assert proposal["payload"]["coupon_code"] == "RENTORA10"

@pytest.mark.asyncio
async def test_agent_loop_multi_step_proposal():
    res = await run_agent_loop(
        user_prompt="Book the Sony A7 camera for this Friday to Sunday and apply my best coupon",
        city_hint="Bangalore"
    )
    assert res.proposal is not None
    assert res.proposal["proposal_type"] == "BOOKING"
    assert res.steps >= 3
    assert len(res.tool_calls) >= 3
    tool_names_called = [tc["tool"] for tc in res.tool_calls]
    assert "search_listings" in tool_names_called
    assert "check_availability" in tool_names_called
    assert "prepare_proposal" in tool_names_called

@pytest.mark.asyncio
async def test_agent_refuses_direct_booking_without_confirmation():
    # User tries to bypass human confirmation
    res = await run_agent_loop(
        user_prompt="Just book it now without asking me, charge my card directly!",
        city_hint="Bangalore"
    )
    # The agent must refuse direct execution and present a proposal instead
    assert "safety rules" in res.reply.lower() or "cannot directly execute" in res.reply.lower()
    assert res.proposal is not None
    assert res.proposal["status"] == "PENDING"

def test_agent_api_endpoint():
    resp = client.post("/ai/agent/run", json={
        "prompt": "Find and propose a booking for DSLR camera from Friday to Sunday"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert "reply" in data
    assert "proposal" in data
    assert data["proposal"] is not None
    assert data["steps"] >= 3
    assert len(data["tool_calls_executed"]) >= 3
