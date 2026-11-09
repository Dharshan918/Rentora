import time
from datetime import datetime, timezone
from typing import Tuple, Optional
from app.core.config import settings
from app.core.logging import logger

try:
    import redis
    redis_client = redis.from_url(settings.redis_url, decode_responses=True)
    redis_client.ping()
except Exception:
    redis_client = None

# In-memory fallback if Redis is offline
_in_memory_quotas = {}

def _get_today_key() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")

def check_and_increment_quota(
    identifier: str,
    estimated_tokens: int = 100
) -> Tuple[bool, int, int]:
    """
    Checks per-day quota for a user UUID or client IP address.
    Returns: (is_allowed, remaining_requests, reset_seconds)
    """
    today = _get_today_key()
    key = f"quota:{today}:{identifier}"
    max_requests = settings.max_daily_requests_per_user

    # Calculate seconds until midnight UTC
    now = datetime.now(timezone.utc)
    seconds_until_midnight = (24 * 3600) - (now.hour * 3600 + now.minute * 60 + now.second)

    if redis_client:
        try:
            current = redis_client.incr(f"{key}:req")
            if current == 1:
                redis_client.expire(f"{key}:req", seconds_until_midnight)

            redis_client.incrby(f"{key}:tokens", estimated_tokens)
            if current == 1:
                redis_client.expire(f"{key}:tokens", seconds_until_midnight)

            remaining = max(0, max_requests - current)
            is_allowed = current <= max_requests
            return is_allowed, remaining, seconds_until_midnight
        except Exception as e:
            logger.warn("redis_quota_failed_fallback_memory", error=str(e))

    # In-memory tracking
    record = _in_memory_quotas.get(key, {"requests": 0, "tokens": 0, "date": today})
    if record["date"] != today:
        record = {"requests": 0, "tokens": 0, "date": today}

    record["requests"] += 1
    record["tokens"] += estimated_tokens
    _in_memory_quotas[key] = record

    remaining = max(0, max_requests - record["requests"])
    is_allowed = record["requests"] <= max_requests
    return is_allowed, remaining, seconds_until_midnight
