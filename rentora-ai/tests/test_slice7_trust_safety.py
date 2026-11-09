import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.features.fraud_risk import evaluate_fraud_risk
from app.features.dispute_assistant import generate_dispute_settlement_proposal

def test_evaluate_fraud_risk_low():
    report = evaluate_fraud_risk(
        account_age_days=60,
        is_kyc_verified=True,
        recent_booking_count_1h=0,
        recent_booking_count_24h=1,
        cart_replacement_value=5000.0,
        ip_country="IN",
        user_country="IN"
    )
    assert report.risk_score <= 0.25
    assert report.risk_level == "LOW"
    assert report.recommended_action == "ALLOW"
    assert report.autonomous_action_permitted is False

def test_evaluate_fraud_risk_velocity_and_unverified():
    report = evaluate_fraud_risk(
        account_age_days=1,
        is_kyc_verified=False,
        recent_booking_count_1h=4,
        cart_replacement_value=50000.0,
        ip_country="US",
        user_country="IN"
    )
    assert report.risk_score >= 0.70
    assert report.risk_level in ("HIGH", "CRITICAL")
    assert report.recommended_action in ("MANUAL_REVIEW", "BLOCK")
    assert len(report.signals) >= 3
    assert report.autonomous_action_permitted is False

def test_dispute_proposal_wear_and_tear():
    prop = generate_dispute_settlement_proposal(
        booking_id="book-101",
        dispute_reason="Light scratch from normal use",
        claim_amount=2000.0,
        security_deposit=5000.0,
        inspection_damage_score=0.10
    )
    assert prop.payload.dispute_category == "WEAR_AND_TEAR"
    assert prop.payload.proposed_deduction_amount == 0.0
    assert prop.payload.proposed_refund_to_renter == 5000.0
    assert prop.payload.proposed_payout_to_owner == 0.0
    assert prop.status == "PENDING"
    assert prop.autonomous_action_permitted is False

def test_dispute_proposal_late_return():
    prop = generate_dispute_settlement_proposal(
        booking_id="book-102",
        dispute_reason="Item returned late",
        claim_amount=3000.0,
        security_deposit=5000.0,
        daily_rate=1000.0,
        days_late=2
    )
    assert prop.payload.dispute_category == "LATE_RETURN"
    # 2 days * 1000 * 1.5 = 3000
    assert prop.payload.proposed_deduction_amount == 3000.0
    assert prop.payload.proposed_refund_to_renter == 2000.0
    assert prop.status == "PENDING"
    assert prop.autonomous_action_permitted is False

def test_dispute_proposal_damage_verified():
    prop = generate_dispute_settlement_proposal(
        booking_id="book-103",
        dispute_reason="Broken zoom ring on camera lens",
        claim_amount=4000.0,
        security_deposit=6000.0,
        inspection_damage_score=0.75
    )
    assert prop.payload.dispute_category == "DAMAGE"
    assert prop.payload.proposed_deduction_amount > 0.0
    assert prop.payload.proposed_refund_to_renter > 0.0
    assert prop.payload.proposed_deduction_amount + prop.payload.proposed_refund_to_renter == 6000.0
    assert prop.status == "PENDING"
    assert prop.autonomous_action_permitted is False

@pytest.mark.asyncio
async def test_fastapi_safety_endpoints():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Test evaluate-risk
        risk_resp = await client.post("/api/v1/safety/evaluate-risk", json={
            "account_age_days": 10,
            "is_kyc_verified": True,
            "recent_booking_count_1h": 0,
            "cart_replacement_value": 8000.0
        })
        assert risk_resp.status_code == 200
        risk_data = risk_resp.json()
        assert "risk_score" in risk_data
        assert risk_data["autonomous_action_permitted"] is False

        # Test dispute-proposal
        disp_resp = await client.post("/api/v1/safety/dispute-proposal", json={
            "booking_id": "book-abc",
            "dispute_reason": "Camera lens scratch",
            "claim_amount": 2500.0,
            "security_deposit": 5000.0,
            "daily_rate": 800.0
        })
        assert disp_resp.status_code == 200
        disp_data = disp_resp.json()
        assert disp_data["proposal_type"] == "DISPUTE_SETTLEMENT"
        assert disp_data["status"] == "PENDING"
        assert disp_data["autonomous_action_permitted"] is False
