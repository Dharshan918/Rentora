import json
import asyncio
from typing import AsyncIterator, Dict, Any, List, Optional
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

from app.providers.base import BaseLlmProvider, LlmResponse
from app.core.config import settings
from app.core.logging import logger

try:
    from google import genai
    from google.genai import types
    from google.genai.errors import APIError
except ImportError:
    genai = None
    types = None
    APIError = Exception

class GeminiProvider(BaseLlmProvider):
    """
    Official Google GenAI SDK provider for Gemini 2.5 Flash and embeddings.
    Includes exponential backoff with jitter and structured JSON response enforcement.
    """

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        self.api_key = api_key or settings.gemini_api_key
        self.model = model or settings.gemini_model
        self.client = None
        if genai and self.api_key:
            self.client = genai.Client(api_key=self.api_key)

    def is_available(self) -> bool:
        return self.client is not None

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=8),
        retry=retry_if_exception_type(APIError),
        reraise=True
    )
    async def generate_text(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> LlmResponse:
        if not self.is_available():
            raise RuntimeError("GeminiProvider is not configured with a valid API key.")

        def _call():
            config = types.GenerateContentConfig(
                system_instruction=system_prompt if system_prompt else None,
                temperature=temperature,
                max_output_tokens=max_tokens
            )
            return self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=config
            )

        resp = await asyncio.to_thread(_call)
        text = resp.text or ""
        tokens = resp.usage_metadata.total_token_count if resp.usage_metadata else len(text.split())

        return LlmResponse(
            text=text,
            tokens_used=tokens,
            provider="gemini",
            model=self.model
        )

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=8),
        retry=retry_if_exception_type(APIError),
        reraise=True
    )
    async def generate_json(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1
    ) -> Dict[str, Any]:
        if not self.is_available():
            raise RuntimeError("GeminiProvider is not configured with a valid API key.")

        def _call():
            config = types.GenerateContentConfig(
                system_instruction=system_prompt if system_prompt else None,
                response_mime_type="application/json",
                temperature=temperature
            )
            return self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=config
            )

        resp = await asyncio.to_thread(_call)
        raw_text = resp.text or "{}"
        try:
            return json.loads(raw_text)
        except json.JSONDecodeError as e:
            logger.error("gemini_json_decode_failed", raw_text=raw_text, error=str(e))
            raise RuntimeError("Gemini returned invalid JSON string") from e

    async def generate_stream(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.3
    ) -> AsyncIterator[str]:
        if not self.is_available():
            raise RuntimeError("GeminiProvider is not configured with a valid API key.")

        config = types.GenerateContentConfig(
            system_instruction=system_prompt if system_prompt else None,
            temperature=temperature
        )

        stream = await asyncio.to_thread(
            self.client.models.generate_content_stream,
            model=self.model,
            contents=prompt,
            config=config
        )

        for chunk in stream:
            if chunk.text:
                yield chunk.text

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=8),
        retry=retry_if_exception_type(APIError),
        reraise=True
    )
    async def generate_embedding(self, text: str) -> List[float]:
        if not self.is_available():
            raise RuntimeError("GeminiProvider is not configured with a valid API key.")

        def _call():
            return self.client.models.embed_content(
                model=settings.embedding_model,
                contents=text
            )

        resp = await asyncio.to_thread(_call)
        if resp.embeddings and len(resp.embeddings) > 0:
            return resp.embeddings[0].values
        return []
