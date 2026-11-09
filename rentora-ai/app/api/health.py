from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(tags=["Health"])

@router.get("/health")
def get_health():
    is_gemini = bool(settings.gemini_api_key)
    return {
        "status": "UP",
        "service": "rentora-ai",
        "version": settings.app_version,
        "environment": settings.environment,
        "provider": settings.ai_provider,
        "gemini_configured": is_gemini,
        "active_adapter": "gemini-api" if is_gemini else "mock-gemini-offline"
    }
