import pytest
import json
from fastapi.testclient import TestClient
from app.main import app
from app.core.grounding import verify_and_ground_response, GroundingResult
from app.features.search_intent import extract_search_intent

client = TestClient(app)

@pytest.mark.asyncio
async def test_search_intent_extraction_english():
    intent = await extract_search_intent("Looking for a tent under 800 in Bangalore for 3 days")
    assert intent.category == "Biking & Hiking Gears"
    assert intent.category_slug == "biking-hiking-gears"
    assert intent.city == "Bengaluru"
    assert intent.max_price == 800.0
    assert intent.rental_days == 3

@pytest.mark.asyncio
async def test_search_intent_extraction_multilingual():
    # Hinglish query
    intent_hi = await extract_search_intent("Mujhe Bangalore mein camera rent pe chahiye 2 din ke liye")
    assert intent_hi.category == "Camera & Lenses"
    assert intent_hi.city == "Bengaluru"
    assert intent_hi.rental_days == 2

    # Tamil phrasing
    intent_ta = await extract_search_intent("Chennai la laptop vaadagai thevai 5 naatkal")
    assert intent_ta.category == "Laptops / Computers"
    assert intent_ta.city == "Chennai"
    assert intent_ta.rental_days == 5

def test_grounding_checker_valid():
    verified = [{
        "product_id": "9f08188a-79d2-472e-88e4-4ec23d61094e",
        "title": "Sony Alpha 7 IV",
        "daily_price": 1200.00,
        "deposit": 5000.00,
        "city": "Bengaluru"
    }]

    text = "You can rent the Sony Alpha 7 IV (9f08188a-79d2-472e-88e4-4ec23d61094e) for ₹1200 per day with ₹5000 deposit in Bengaluru."
    result = verify_and_ground_response(text, verified)

    assert result.is_grounded is True
    assert len(result.unverified_entities) == 0
    assert result.clean_text == text

def test_grounding_checker_catches_hallucinated_id():
    verified = [{
        "product_id": "9f08188a-79d2-472e-88e4-4ec23d61094e",
        "title": "Sony Alpha 7 IV",
        "daily_price": 1200.00,
        "deposit": 5000.00
    }]

    # Invented UUID
    hallucinated_text = "I recommend this secret camera: e0000000-0000-0000-0000-000000000099 for ₹1200/day."
    result = verify_and_ground_response(hallucinated_text, verified)

    assert result.is_grounded is False
    assert any("e0000000" in item for item in result.unverified_entities)
    # Text was sanitized to verified listings only
    assert "e0000000" not in result.clean_text
    assert "Sony Alpha 7 IV" in result.clean_text

def test_grounding_checker_catches_hallucinated_price():
    verified = [{
        "product_id": "9f08188a-79d2-472e-88e4-4ec23d61094e",
        "title": "Sony Alpha 7 IV",
        "daily_price": 1200.00,
        "deposit": 5000.00
    }]

    # Invented phantom discount price of ₹99
    hallucinated_text = "Special deal today: rent the Sony Alpha for only ₹99 per day!"
    result = verify_and_ground_response(hallucinated_text, verified)

    assert result.is_grounded is False
    assert any("99" in item for item in result.unverified_entities)
    assert "₹99" not in result.clean_text

def test_chat_sync_endpoint():
    resp = client.post("/ai/chat", json={
        "message": "I want to rent a camera in Bangalore under 2000",
        "city": "Bengaluru"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert "reply" in data
    assert "products" in data
    assert "extracted_filters" in data
    assert data["extracted_filters"]["category"] == "Camera & Lenses"

def test_chat_stream_endpoint():
    with client.stream("POST", "/ai/chat/stream", json={"message": "Can I rent a camera?"}) as response:
        assert response.status_code == 200
        assert "text/event-stream" in response.headers["content-type"]
        chunks = []
        for line in response.iter_lines():
            if line:
                chunks.append(line)
        full_stream = "\n".join(chunks)
        assert "data:" in full_stream
        assert "data: [DONE]" in full_stream
