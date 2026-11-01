import os
import json
import logging
from typing import List, Dict, Any, Optional
from adapters.base_adapter import BaseLLMAdapter
from adapters.mock_adapter import MockGeminiAdapter

logger = logging.getLogger(__name__)

class GeminiAdapter(BaseLLMAdapter):
    """Gemini API provider adapter with automatic fallback to MockGeminiAdapter on errors or missing key."""

    def __init__(self, api_key: Optional[str] = None, model: str = "gemini-2.5-flash"):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY", "")
        self.model = model or os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        self.mock_fallback = MockGeminiAdapter()
        self.client = None

        if self.api_key:
            try:
                from google import genai
                self.client = genai.Client(api_key=self.api_key)
                logger.info("Initialized Gemini Client with model: %s", self.model)
            except Exception as e:
                logger.warning("Failed to initialize google-genai client: %s; falling back to mock adapter", e)
                self.client = None

    def generate_listing_draft(
        self,
        notes: str,
        category_hint: Optional[str] = None,
        images: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        if not self.client:
            return self.mock_fallback.generate_listing_draft(notes, category_hint, images)

        prompt = (
            "You are an expert rental marketplace assistant for Rentora. "
            "Based on the following item notes from an owner, generate a structured listing draft in JSON format.\n"
            f"Owner notes: {notes}\n"
            f"Category hint: {category_hint or 'None'}\n\n"
            "Return valid JSON ONLY with the following exact keys:\n"
            "{\n"
            '  "title": "Clear, concise title (max 70 chars)",\n'
            '  "description": "Rich description with specs, condition, and included accessories",\n'
            '  "suggested_category_slug": "electronics | photography | sports-equipment | tools | furniture | books",\n'
            '  "suggested_condition": "NEW | LIKE_NEW | GOOD | FAIR",\n'
            '  "suggested_daily_price": float (in INR),\n'
            '  "suggested_deposit": float (in INR),\n'
            '  "suggested_rental_terms": "Rental rules, handling care, return guidelines"\n'
            "}"
        )

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt
            )
            text = response.text.strip()
            # Clean possible markdown fence
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
            data = json.loads(text.strip())
            data["ai_confidence"] = 0.95
            data["provider"] = "gemini-api"
            return data
        except Exception as e:
            logger.warning("Gemini API call failed for listing draft: %s. Using mock fallback.", e)
            return self.mock_fallback.generate_listing_draft(notes, category_hint, images)

    def extract_search_intent(
        self,
        query: str,
        chat_history: Optional[List[Dict[str, str]]] = None,
        location_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        if not self.client:
            return self.mock_fallback.extract_search_intent(query, chat_history, location_context)

        prompt = (
            "You are a rental search assistant for Rentora. "
            "Analyze the renter's query and extract search filters in valid JSON format.\n"
            f"User query: {query}\n"
            f"Context: {location_context or {}}\n\n"
            "Return valid JSON ONLY with keys:\n"
            "{\n"
            '  "keyword": "search terms or empty string",\n'
            '  "category_slug": "category slug or null",\n'
            '  "max_price": float or null,\n'
            '  "city": "city name or null",\n'
            '  "conversational_reply": "Friendly 1-line response introducing the results"\n'
            "}"
        )

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt
            )
            text = response.text.strip()
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
            data = json.loads(text.strip())
            data["provider"] = "gemini-api"
            return data
        except Exception as e:
            logger.warning("Gemini search intent extraction failed: %s. Using mock fallback.", e)
            return self.mock_fallback.extract_search_intent(query, chat_history, location_context)

    def rag_query(
        self,
        question: str,
        context_chunks: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        if not self.client:
            return self.mock_fallback.rag_query(question, context_chunks)

        if not context_chunks:
            return {
                "answer": "I do not have enough verified Rentora policy information to answer that question.",
                "citations": [],
                "abstain": True,
                "provider": "gemini-api"
            }

        chunks_text = "\n\n".join(
            f"[{c.get('citation_reference')}]: {c.get('chunk_text')}"
            for c in context_chunks
        )

        prompt = (
            "You are Rentora's Policy & Trust Assistant. Answer the question STRICTLY using the provided policy chunks below. "
            "Never invent terms, policies, or figures. You MUST cite the source in square brackets (e.g. [Damage Policy §3.2]). "
            "If the question cannot be answered from the provided chunks, state that you do not have enough information and set abstain to true.\n\n"
            f"POLICY CHUNKS:\n{chunks_text}\n\n"
            f"USER QUESTION: {question}\n\n"
            "Return valid JSON ONLY:\n"
            "{\n"
            '  "answer": "Grounded answer citing sections",\n'
            '  "citations": ["citation 1", "citation 2"],\n'
            '  "abstain": boolean\n'
            "}"
        )

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt
            )
            text = response.text.strip()
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
            data = json.loads(text.strip())
            data["provider"] = "gemini-api"
            return data
        except Exception as e:
            logger.warning("Gemini RAG query failed: %s. Using mock fallback.", e)
            return self.mock_fallback.rag_query(question, context_chunks)

    def generate_recommendations(
        self,
        user_context: Dict[str, Any],
        candidates: List[Dict[str, Any]]
    ) -> List[str]:
        return self.mock_fallback.generate_recommendations(user_context, candidates)
