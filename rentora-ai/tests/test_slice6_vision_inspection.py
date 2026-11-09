import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.features.vision_search import analyze_visual_image, execute_visual_search
from app.features.condition_inspection import inspect_handover_condition

def test_vision_image_analysis():
    # 1. Camera image analysis
    cam_res = analyze_visual_image(
        image_bytes=b"fake-jpeg-bytes-sony-camera",
        filename="sony_a7_camera_capture.jpg"
    )
    assert "Camera" in cam_res["detected_object"]
    assert cam_res["category_slug"] == "photography"
    assert cam_res["brand"] == "Sony"
    assert cam_res["confidence"] >= 0.85

    # 2. Drill image analysis
    drill_res = analyze_visual_image(
        image_bytes=b"fake-jpeg-bytes-bosch-drill",
        filename="bosch_hammer_drill.jpg"
    )
    assert "Tool" in drill_res["detected_object"] or "Drill" in drill_res["detected_object"]
    assert drill_res["category_slug"] == "tools"
    assert drill_res["brand"] == "Bosch"

@pytest.mark.asyncio
async def test_execute_visual_search():
    res = await execute_visual_search(
        filename="canon_eos_r5.jpg",
        city="Bangalore"
    )
    assert "query_visual_analysis" in res
    assert res["query_visual_analysis"]["category_slug"] == "photography"
    assert "disclaimer" in res
    assert "Grounded" in res["disclaimer"]

def test_condition_inspection_clean():
    clean_res = inspect_handover_condition(
        pre_image_bytes=b"pre-handover-photo",
        post_image_bytes=b"post-return-photo",
        category_slug="photography",
        damage_description_hint="Normal return, slight handling dust on rubber grip"
    )
    assert clean_res["assessment"] == "MATCH"
    assert clean_res["damage_score"] < 0.20
    assert clean_res["recommendation"] == "SAFE_TO_RELEASE_DEPOSIT"
    assert clean_res["autonomous_action_permitted"] is False
    assert "ADVISORY" in clean_res["disclaimer"]

def test_condition_inspection_damage_detected():
    damaged_res = inspect_handover_condition(
        pre_image_bytes=b"pre-handover-photo",
        post_image_bytes=b"post-return-photo",
        category_slug="photography",
        damage_description_hint="Deep crack on display glass and broken battery door latch"
    )
    assert damaged_res["assessment"] == "DAMAGE_DETECTED"
    assert damaged_res["damage_score"] > 0.60
    assert len(damaged_res["detected_anomalies"]) >= 2
    assert damaged_res["recommendation"] == "FLAG_FOR_OPERATOR_REVIEW"
    assert damaged_res["autonomous_action_permitted"] is False
    assert "ADVISORY" in damaged_res["disclaimer"]

@pytest.mark.asyncio
async def test_fastapi_vision_endpoints():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Vision search endpoint
        search_res = await client.post("/ai/vision/search", json={
            "filename": "sony_alpha_camera.png",
            "city": "Bangalore"
        })
        assert search_res.status_code == 200
        search_json = search_res.json()
        assert "query_visual_analysis" in search_json
        assert search_json["query_visual_analysis"]["category_slug"] == "photography"

        # 2. Condition inspection endpoint
        inspect_res = await client.post("/ai/vision/inspect-condition", json={
            "pre_image_url": "https://storage.rentora.local/inspections/pre_1.jpg",
            "post_image_url": "https://storage.rentora.local/inspections/post_1.jpg",
            "damage_description_hint": "Small surface scratch on outer hood"
        })
        assert inspect_res.status_code == 200
        inspect_json = inspect_res.json()
        assert inspect_json["autonomous_action_permitted"] is False
        assert "disclaimer" in inspect_json
