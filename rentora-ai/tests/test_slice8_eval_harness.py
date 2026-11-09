import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from eval.runner import run_evaluation_suite_async

@pytest.mark.asyncio
async def test_evaluation_runner_golden_dataset():
    """Verifies that the offline evaluation benchmark achieves target grounding and accuracy."""
    report = await run_evaluation_suite_async("eval/golden_dataset.json")
    assert report is not None
    assert "summary" in report
    summary = report["summary"]
    assert summary["total_cases"] >= 10
    assert summary["grounding_pass_rate"] == 1.0
    assert summary["overall_accuracy"] >= 80.0

@pytest.mark.asyncio
async def test_prometheus_metrics_endpoint():
    """Verifies GET /metrics returns standard prometheus exposition format."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Trigger an endpoint first to record metrics
        await client.get("/health")
        resp = await client.get("/metrics")
        assert resp.status_code == 200
        assert "text/plain" in resp.headers.get("content-type", "")
        content = resp.text
        assert "rentora_ai_requests_total" in content
        assert "rentora_ai_request_duration_seconds" in content

@pytest.mark.asyncio
async def test_correlation_id_propagation():
    """Verifies X-Correlation-ID is propagated through FastAPI responses for tracing."""
    transport = ASGITransport(app=app)
    test_trace_id = "rentora-trace-uuid-12345"
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/health", headers={"X-Correlation-ID": test_trace_id})
        assert resp.status_code == 200
        assert resp.headers.get("X-Correlation-ID") == test_trace_id

@pytest.mark.asyncio
async def test_eval_api_endpoints():
    """Verifies GET /api/v1/eval/report returns live benchmark metrics."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/api/v1/eval/report")
        assert resp.status_code == 200
        data = resp.json()
        assert "summary" in data
        assert data["summary"]["grounding_pass_rate"] == 1.0
        assert data["summary"]["overall_accuracy"] >= 80.0
