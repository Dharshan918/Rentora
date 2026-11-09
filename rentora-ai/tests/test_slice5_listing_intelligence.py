import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.features.listing_intelligence import generate_smart_listing_draft, evaluate_listing_quality
from app.features.pricing_suggest import suggest_pricing
from app.features.attribute_extraction import extract_listing_attributes
from app.knowledge.studio import check_policy_conflict

def test_attribute_extraction():
    notes = "Sony A7 III mirrorless camera in mint condition. Comes with 28-70mm lens, 2 batteries, charger, and 64GB SD card."
    attrs = extract_listing_attributes(notes)
    
    assert attrs["brand"] == "Sony"
    assert attrs["condition"] == "LIKE_NEW"
    assert len(attrs["accessories_included"]) >= 3
    assert any("Battery" in item or "Batteries" in item for item in attrs["accessories_included"])
    assert any("Charger" in item for item in attrs["accessories_included"])
    assert any("Lens" in item for item in attrs["accessories_included"])
    assert "Storage / Memory" in attrs["specifications"]

def test_smart_listing_draft_generation():
    notes = "Bosch 18V cordless hammer drill kit with 2 batteries, charger, and case. Used a few times, excellent condition."
    draft = generate_smart_listing_draft(notes=notes)
    
    assert "Bosch" in draft["title"]
    assert draft["suggested_category_slug"] == "tools"
    assert draft["suggested_condition"] in ["NEW", "LIKE_NEW", "GOOD"]
    assert draft["suggested_daily_price"] >= 200.0
    assert draft["suggested_deposit"] >= 500.0
    assert "### Overview" in draft["description"]
    assert "### What is Included" in draft["description"]
    assert "### Key Specifications" in draft["description"]
    assert draft["quality_score"] > 60
    assert draft["quality_grade"] in ["GOOD", "EXCELLENT"]

def test_competitive_pricing_suggestion():
    # 1. Photography test
    photo_quote = suggest_pricing(category_slug="photography", condition="NEW", city="Bangalore")
    assert photo_quote["category_slug"] == "photography"
    assert photo_quote["suggested_daily_price"] > 500.0
    assert photo_quote["price_range_low"] < photo_quote["suggested_daily_price"]
    assert photo_quote["price_range_high"] > photo_quote["suggested_daily_price"]
    assert photo_quote["suggested_deposit"] >= photo_quote["suggested_daily_price"] * 3

    # 2. Tools test with replacement value
    drill_quote = suggest_pricing(category_slug="tools", condition="GOOD", replacement_value=12000.0)
    assert drill_quote["suggested_daily_price"] >= 150.0
    assert drill_quote["suggested_deposit"] <= 12000.0 * 0.8
    assert "Tools" in drill_quote["rationale"]

def test_listing_quality_evaluation():
    # Good listing
    good_eval = evaluate_listing_quality(
        title="Sony Alpha A7 III 4K Mirrorless Camera Kit",
        description="Comprehensive camera kit with 28-70mm f/3.5-5.6 OSS Lens. Included in package: 2 original NP-FZ100 batteries, fast charger, 64GB high speed SD card, and protective bag. Maintained scratchless.",
        daily_price=1200.0,
        deposit=5000.0,
        rental_terms="Return clean with all cables. Govt ID verification required at handover.",
        images_count=4
    )
    assert good_eval["score"] >= 80
    assert good_eval["grade"] == "EXCELLENT"
    assert all(item["passed"] for item in good_eval["checklist"] if item["item"] in ["Detailed Description", "Itemized Accessories"])

    # Weak listing
    weak_eval = evaluate_listing_quality(
        title="drill",
        description="works",
        daily_price=20.0, # Below floor
        deposit=0.0,
        rental_terms="",
        images_count=0
    )
    assert weak_eval["score"] < 40
    assert weak_eval["grade"] == "NEEDS_IMPROVEMENT"

def test_policy_conflict_detection():
    # Conflicting policy draft
    conflict_draft = check_policy_conflict(
        title="Custom Store Damage Rules",
        content="All security deposits are non-refundable and kept as platform cleaning fees. In case of cancellation, zero refund is given."
    )
    assert conflict_draft["has_conflict"] is True
    assert conflict_draft["status"] == "REJECTED"
    assert len(conflict_draft["conflicts"]) >= 2
    assert any("Deposit" in c["rule"] for c in conflict_draft["conflicts"])
    assert any("Cancellation" in c["rule"] for c in conflict_draft["conflicts"])

    # Compliant policy draft
    clean_draft = check_policy_conflict(
        title="Camera Care & Lens Cleaning Protocol",
        content="Please clean optics using the provided microfiber cloth and blower only. Return with lens cap secured. Deposits are fully refunded within 24 hours of return if inspection confirms zero sensor scratches."
    )
    assert clean_draft["has_conflict"] is False
    assert clean_draft["status"] == "APPROVED"

@pytest.mark.asyncio
async def test_fastapi_listing_and_knowledge_endpoints():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Listing draft
        draft_res = await client.post("/ai/listing/draft", json={
            "notes": "Sony A7 III with 28-70mm lens and 2 batteries in mint condition",
            "city": "Bangalore"
        })
        assert draft_res.status_code == 200
        draft_json = draft_res.json()
        assert "Sony" in draft_json["title"]
        assert draft_json["suggested_daily_price"] > 0
        assert "quality_score" in draft_json

        # 2. Pricing suggest
        price_res = await client.post("/ai/pricing/suggest", json={
            "category_slug": "sports",
            "condition": "LIKE_NEW"
        })
        assert price_res.status_code == 200
        price_json = price_res.json()
        assert price_json["suggested_daily_price"] >= 250.0

        # 3. Policy conflict check
        conflict_res = await client.post("/ai/knowledge/conflict-check", json={
            "title": "Strict Return Clause",
            "content": "Late returns will result in immediate forfeiture of the entire non-refundable deposit."
        })
        assert conflict_res.status_code == 200
        conflict_json = conflict_res.json()
        assert conflict_json["has_conflict"] is True
