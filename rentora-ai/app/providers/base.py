from abc import ABC, abstractmethod
from typing import AsyncIterator, Dict, Any, List, Optional
from pydantic import BaseModel

class LlmResponse(BaseModel):
    text: str
    tokens_used: int = 0
    provider: str
    model: str
    finish_reason: Optional[str] = "stop"

class BaseLlmProvider(ABC):
    """
    Abstract interface for all LLM providers in Rentora AI.
    Shields application logic from provider-specific SDK changes.
    """

    @abstractmethod
    async def generate_text(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> LlmResponse:
        pass

    @abstractmethod
    async def generate_json(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1
    ) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def generate_stream(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.3
    ) -> AsyncIterator[str]:
        pass

    @abstractmethod
    async def generate_embedding(
        self,
        text: str
    ) -> List[float]:
        pass
