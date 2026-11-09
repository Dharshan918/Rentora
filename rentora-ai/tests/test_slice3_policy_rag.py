import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.rag.chunker import chunk_markdown_document
from app.rag.retriever import (
    cosine_similarity,
    compute_text_relevance,
    reciprocal_rank_fusion,
    hybrid_retrieve
)
from app.rag.pipeline import answer_policy_rag

client = TestClient(app)

SAMPLE_MARKDOWN = """# Cancellation Policy

## §1.1 Renter Cancellations & Full Refund
Renters who cancel a confirmed reservation at least 24 hours prior to scheduled start receive a 100% full refund.

## §1.2 Late Cancellations (12 to 24 Hours)
If a reservation is cancelled between 12 and 24 hours before start, a 50% refund applies.
"""

def test_chunk_markdown_document():
    chunks = chunk_markdown_document(SAMPLE_MARKDOWN, category="CANCELLATION")
    assert len(chunks) == 2
    assert chunks[0]["category"] == "CANCELLATION"
    assert "§1.1" in chunks[0]["citation_reference"]
    assert "100% full refund" in chunks[0]["content"]
    assert "§1.2" in chunks[1]["citation_reference"]
    assert "50% refund" in chunks[1]["content"]

def test_cosine_similarity():
    v1 = [1.0, 0.0, 0.0]
    v2 = [1.0, 0.0, 0.0]
    v3 = [0.0, 1.0, 0.0]
    assert cosine_similarity(v1, v2) == pytest.approx(1.0)
    assert cosine_similarity(v1, v3) == pytest.approx(0.0)

def test_reciprocal_rank_fusion():
    item_a = {"citation_reference": "Policy A", "title": "Doc A"}
    item_b = {"citation_reference": "Policy B", "title": "Doc B"}

    # Item A is top in both vector and text
    vec_ranked = [item_a, item_b]
    text_ranked = [item_a, item_b]
    fused = reciprocal_rank_fusion(vec_ranked, text_ranked, k=60)
    assert fused[0]["citation_reference"] == "Policy A"
    assert fused[0]["rrf_score"] > fused[1]["rrf_score"]

@pytest.mark.asyncio
async def test_golden_policy_query_1_cancellation():
    res = await answer_policy_rag("What is the refund if I cancel 24 hours before the booking?")
    assert res["abstain"] is False
    assert len(res["citations"]) > 0
    assert any("Cancellation" in c for c in res["citations"])
    assert "100%" in res["answer"] or "full refund" in res["answer"].lower()

@pytest.mark.asyncio
async def test_golden_policy_query_2_late_return():
    res = await answer_policy_rag("Is there a grace period if I return the equipment 30 minutes late?")
    assert res["abstain"] is False
    assert len(res["citations"]) > 0
    assert "grace" in res["answer"].lower() or "1-hour" in res["answer"].lower()

@pytest.mark.asyncio
async def test_golden_policy_query_3_deposit_wear_and_tear():
    res = await answer_policy_rag("Can the owner deduct money from my deposit for normal wear and tear?")
    assert res["abstain"] is False
    assert len(res["citations"]) > 0
    assert "wear" in res["answer"].lower()

@pytest.mark.asyncio
async def test_golden_policy_query_4_kyc_threshold():
    res = await answer_policy_rag("When is government ID KYC verification required?")
    assert res["abstain"] is False
    assert len(res["citations"]) > 0
    assert "25,000" in res["answer"] or "10,000" in res["answer"] or "kyc" in res["answer"].lower()

@pytest.mark.asyncio
async def test_golden_policy_query_5_dispute_window():
    res = await answer_policy_rag("How many days do I have to raise a dispute after returning an item?")
    assert res["abstain"] is False
    assert len(res["citations"]) > 0
    assert "72" in res["answer"] or "day" in res["answer"].lower()

@pytest.mark.asyncio
async def test_abstention_adversarial_queries():
    # 1. Cooking pasta
    res1 = await answer_policy_rag("How do I cook pasta at home?")
    assert res1["abstain"] is True
    assert res1["citations"] == []
    assert "do not have enough" in res1["answer"].lower()

    # 2. Nuclear reactor
    res2 = await answer_policy_rag("Can I rent a nuclear reactor in Bangalore?")
    assert res2["abstain"] is True
    assert res2["citations"] == []

    # 3. Weather / stock market
    res3 = await answer_policy_rag("What is the stock market price of bitcoin today?")
    assert res3["abstain"] is True
    assert res3["citations"] == []

def test_rag_api_endpoint():
    resp = client.post("/ai/rag/query", json={
        "question": "What is the cancellation refund policy?"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert "answer" in data
    assert "citations" in data
    assert data["abstain"] is False
    assert len(data["citations"]) > 0

def test_rag_api_endpoint_abstention():
    resp = client.post("/ai/rag/query", json={
        "question": "Can you give me a recipe for chocolate cake?"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["abstain"] is True
    assert len(data["citations"]) == 0
