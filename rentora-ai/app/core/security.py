from typing import Optional, Dict
from app.core.config import settings

def get_internal_tool_headers(delegated_user_id: Optional[str] = None) -> Dict[str, str]:
    """
    Constructs authorized headers to communicate with Spring Boot internal tool APIs.
    Forwards the service secret and user context to preserve RBAC and ownership invariants.
    """
    headers = {
        "X-Rentora-Internal-Secret": settings.rentora_internal_secret,
        "Content-Type": "application/json"
    }
    if delegated_user_id:
        headers["X-Delegated-User-Id"] = delegated_user_id
    return headers
