from app.core.config import settings
from app.core.logging import logger
from app.providers.base import BaseLlmProvider
from app.providers.fake import FakeProvider
from app.providers.gemini import GeminiProvider

_provider_instance: BaseLlmProvider = None

def get_llm_provider(force_provider: str = None) -> BaseLlmProvider:
    """
    Factory function returning the active LLM provider.
    Degrades safely to FakeProvider if Gemini is unconfigured or force_provider='fake'.
    """
    global _provider_instance
    provider_name = (force_provider or settings.ai_provider or "fake").lower()

    if provider_name == "gemini":
        gemini = GeminiProvider()
        if gemini.is_available():
            return gemini
        logger.warn(
            "gemini_not_available_fallback_to_fake",
            reason="Missing or invalid GEMINI_API_KEY"
        )
        return FakeProvider()

    return FakeProvider()
