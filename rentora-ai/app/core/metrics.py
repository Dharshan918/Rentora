import time
from typing import Callable
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST

# 1. Prometheus Metrics Definitions
REQUEST_COUNT = Counter(
    "rentora_ai_requests_total",
    "Total AI service requests",
    ["endpoint", "method", "status"]
)

REQUEST_LATENCY = Histogram(
    "rentora_ai_request_duration_seconds",
    "Request latency in seconds",
    ["endpoint", "method"],
    buckets=[0.01, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0]
)

TOKEN_USAGE = Counter(
    "rentora_ai_token_usage_total",
    "Total token usage counter",
    ["provider", "type"]  # type: input, output
)

ABSTENTIONS = Counter(
    "rentora_ai_abstentions_total",
    "Total honest abstentions or ungrounded refusals",
    ["reason"]
)

GROUNDING_FAILURES = Counter(
    "rentora_ai_grounding_failures_total",
    "Count of ungrounded or hallucinated inventory caught by grounding checker",
    ["feature"]
)

CIRCUIT_BREAKER_FALLBACKS = Counter(
    "rentora_ai_circuit_breaker_trips_total",
    "Count of fallback executions triggered due to offline LLM",
    ["feature"]
)

class PrometheusMetricsMiddleware(BaseHTTPMiddleware):
    """
    Middleware that captures request duration and endpoint counts,
    and forwards/extracts X-Correlation-ID for distributed trace correlation.
    """
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Extract or generate correlation id
        correlation_id = request.headers.get("X-Correlation-ID") or request.headers.get("x-request-id") or ""
        
        start_time = time.time()
        endpoint = request.url.path
        method = request.method

        # Skip recording metrics endpoint itself to avoid noise
        if endpoint == "/metrics":
            return await call_next(request)

        try:
            response = await call_next(request)
            status_code = response.status_code
        except Exception:
            status_code = 500
            raise
        finally:
            duration = time.time() - start_time
            REQUEST_COUNT.labels(endpoint=endpoint, method=method, status=str(status_code)).inc()
            REQUEST_LATENCY.labels(endpoint=endpoint, method=method).observe(duration)

        if correlation_id:
            response.headers["X-Correlation-ID"] = correlation_id

        return response

def get_prometheus_metrics() -> Response:
    """Returns raw Prometheus metrics exposition."""
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
