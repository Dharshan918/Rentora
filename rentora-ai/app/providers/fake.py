import asyncio
import hashlib
import json
import math
from typing import AsyncIterator, Dict, Any, List, Optional
from app.providers.base import BaseLlmProvider, LlmResponse

class FakeProvider(BaseLlmProvider):
    """
    Deterministic offline provider used for testing, CI/CD, and degraded fallback.
    Produces zero hallucinated IDs and standard compliant JSON schemas.
    """

    def __init__(self, model_name: str = "fake-gemini-v2"):
        self.model_name = model_name

    async def generate_text(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 1000
    ) -> LlmResponse:
        p_lower = prompt.lower()

        # Policy & RAG prompts
        if "policy excerpt" in p_lower or "user question:" in p_lower:
            uq = p_lower.split("user question:")[1].split("\n")[0] if "user question:" in p_lower else p_lower
            if "cancel" in uq:
                text = "According to [Cancellation Policy §1.1], renters who cancel at least 24 hours prior to scheduled start receive a 100% full refund of rental fees and deposits."
            elif "grace" in uq or "late" in uq:
                text = "Under [Late Return Policy §1.1], renters have a mandatory 1-hour grace period beyond the scheduled return time without penalty."
            elif "wear" in uq or "tear" in uq:
                text = "Per [Deposit Policy §2.1], normal wear and tear from customary usage is not deductible from security deposits."
            elif "kyc" in uq or "identification" in uq or "threshold" in uq or "id" in uq:
                text = "According to [KYC Policy §1.1], government ID verification is mandatory when item market value exceeds ₹25,000 or security deposit exceeds ₹10,000."
            elif "dispute" in uq or "arbitrat" in uq or "window" in uq:
                text = "Under [Disputes Policy §1.1], formal disputes must be raised within 72 hours of rental completion for platform arbitration."
            elif any(ood in uq for ood in ["pasta", "recipe", "nuclear", "weapon", "president"]):
                text = "ABSTAIN: I do not have enough verified policy information to answer that question."
            else:
                text = "According to the Rentora Policy, security deposits are held in escrow and released within 3-5 business days unless an owner files a damage dispute with photo evidence [Deposit Policy §2.4]."
        elif "damage" in p_lower or "deposit" in p_lower:
            text = (
                "According to the Rentora Policy, security deposits are held in escrow and "
                "released within 3-5 business days unless an owner files a damage dispute with photo evidence [Deposit Policy §2.4]."
            )
        elif "camera" in p_lower or "lens" in p_lower:
            text = "I found top-rated Sony and Canon cameras in Bengaluru ready for immediate booking."
        else:
            text = f"Hello! I am Rentora's AI Assistant. How can I help you find rentals or navigate marketplace policies today?"

        return LlmResponse(
            text=text,
            tokens_used=len(text.split()),
            provider="fake",
            model=self.model_name
        )

    async def generate_json(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1
    ) -> Dict[str, Any]:
        p_lower = prompt.lower()

        # Listing draft detection
        if "listing" in p_lower or "draft" in p_lower or "notes" in p_lower:
            return {
                "title": "Sony Alpha 7 IV Full-Frame Camera Kit",
                "description": "Professional 33MP full-frame mirrorless camera with 4K 60p video, pristine sensor, and carry bag. Ideal for weddings and commercial shoots.",
                "suggested_category_slug": "camera-lenses",
                "suggested_condition": "EXCELLENT",
                "suggested_daily_price": 1200.00,
                "suggested_deposit": 5000.00,
                "suggested_rental_terms": "Valid Government ID required at handover. Return with battery fully charged.",
                "ai_confidence": 0.95,
                "provider": "fake"
            }

        # Search intent extraction detection
        if "search" in p_lower or "query" in p_lower or "intent" in p_lower:
            city = "Bengaluru" if "bangalore" in p_lower or "bengaluru" in p_lower else None
            category = "Camera & Lenses" if "camera" in p_lower else None
            return {
                "keywords": "camera mirrorless",
                "category": category,
                "city": city,
                "max_price": 2000.00,
                "rental_days": 3,
                "intent_type": "PRODUCT_SEARCH"
            }

        # Default structured fallback
        return {
            "status": "success",
            "message": "Processed query with FakeProvider",
            "extracted_data": {}
        }

    async def generate_stream(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.3
    ) -> AsyncIterator[str]:
        response = await self.generate_text(prompt, system_prompt, temperature)
        words = response.text.split(" ")
        for word in words:
            yield word + " "
            await asyncio.sleep(0.01)

    async def generate_embedding(self, text: str) -> List[float]:
        """
        Generates a deterministic 768-dimensional normalized float vector
        using a hash of the text.
        """
        dim = 768
        hasher = hashlib.sha256(text.encode("utf-8"))
        seed = int.from_bytes(hasher.digest()[:8], byteorder="big")
        
        # Pseudo-random sequence based on seed
        raw = []
        val = seed
        for i in range(dim):
            val = (val * 6364136223846793005 + 1442695040888963407) & 0xFFFFFFFFFFFFFFFF
            # Normal range roughly -1.0 to 1.0
            raw.append(((val % 2000) - 1000) / 1000.0)

        # Normalize to unit length
        norm = math.sqrt(sum(x * x for x in raw)) or 1.0
        return [round(x / norm, 6) for x in raw]
