import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings
from app.core.security import get_internal_tool_headers
from app.db.models import AiConversation, AiMessage, AiProposal, AiQuota

client = TestClient(app)

def test_health_check_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "UP"
    assert data["service"] == "rentora-ai"
    assert "version" in data
    assert "provider" in data
    assert "active_adapter" in data

def test_internal_tool_headers():
    headers_no_user = get_internal_tool_headers()
    assert "X-Rentora-Internal-Secret" in headers_no_user
    assert headers_no_user["X-Rentora-Internal-Secret"] == settings.rentora_internal_secret
    assert "X-Delegated-User-Id" not in headers_no_user

    test_user_id = "11111111-2222-3333-4444-555555555555"
    headers_with_user = get_internal_tool_headers(delegated_user_id=test_user_id)
    assert headers_with_user["X-Delegated-User-Id"] == test_user_id

def test_model_instantiations():
    conv = AiConversation(session_id="test-session-123", title="Test Conversation")
    assert conv.session_id == "test-session-123"
    assert conv.status == "ACTIVE"

    msg = AiMessage(role="USER", content="I need a camera", tokens_used=12)
    assert msg.role == "USER"
    assert msg.tokens_used == 12

    prop = AiProposal(
        user_id="11111111-2222-3333-4444-555555555555",
        proposal_type="BOOKING_INTENT",
        payload='{"productId": "abc", "days": 3}'
    )
    assert prop.proposal_type == "BOOKING_INTENT"
    assert prop.status == "PENDING"
