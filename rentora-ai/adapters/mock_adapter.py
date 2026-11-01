import re
from typing import List, Dict, Any, Optional
from adapters.base_adapter import BaseLLMAdapter

class MockGeminiAdapter(BaseLLMAdapter):
    """Deterministic offline adapter simulating Gemini for offline testing and fallbacks."""

    def generate_listing_draft(
        self,
        notes: str,
        category_hint: Optional[str] = None,
        images: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        text = (notes or "").strip()
        lower = text.lower()

        # Category inference
        category = "electronics"
        if any(w in lower for w in ["camera", "lens", "dslr", "tripod", "sony", "canon", "nikon"]):
            category = "photography"
        elif any(w in lower for w in ["tent", "camp", "trek", "backpack", "sleeping bag", "cycle", "racket"]):
            category = "sports-equipment"
        elif any(w in lower for w in ["drill", "saw", "tool", "ladder", "hammer", "wrench"]):
            category = "tools"
        elif any(w in lower for w in ["chair", "table", "desk", "sofa", "bed"]):
            category = "furniture"
        elif any(w in lower for w in ["book", "novel", "textbook"]):
            category = "books"
        elif category_hint:
            category = category_hint

        # Condition inference
        condition = "GOOD"
        if "brand new" in lower or "sealed" in lower or "new" in lower:
            condition = "NEW"
        elif "like new" in lower or "pristine" in lower or "barely used" in lower or "mint" in lower:
            condition = "LIKE_NEW"
        elif "fair" in lower or "scratches" in lower or "wear" in lower:
            condition = "FAIR"

        # Pricing heuristic
        daily_price = 500.0
        deposit = 2000.0
        if category == "photography":
            daily_price = 950.0
            deposit = 5000.0
        elif category == "sports-equipment":
            daily_price = 450.0
            deposit = 1500.0
        elif category == "tools":
            daily_price = 350.0
            deposit = 1000.0

        # Title formatting
        words = [w.capitalize() for w in text.split()[:7]]
        title = " ".join(words) if words else "High Quality Rental Item"
        if len(title) < 10:
            title = f"{title} - Excellent Condition for Rent"

        description = (
            f"**Item Overview**:\n{text}\n\n"
            f"**Condition & Inclusions**:\nClean, fully functional, and well-maintained {condition.lower()} condition. "
            f"Comes with essential original accessories and storage case.\n\n"
            f"**Rental Notes**:\nVerified safe pickup. Prompt responses guaranteed."
        )

        terms = "Please handle with care. Return in original condition with all cables and accessories. No water exposure."

        return {
            "title": title,
            "description": description,
            "suggested_category_slug": category,
            "suggested_condition": condition,
            "suggested_daily_price": daily_price,
            "suggested_deposit": deposit,
            "suggested_rental_terms": terms,
            "ai_confidence": 0.92,
            "provider": "mock-gemini-offline"
        }

    def extract_search_intent(
        self,
        query: str,
        chat_history: Optional[List[Dict[str, str]]] = None,
        location_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        text = (query or "").strip()
        lower = text.lower()

        # Extract max price
        max_price = None
        price_match = re.search(r'(?:under|below|max|within|less than|\<=?|₹|\$)\s*(\d+)', lower)
        if price_match:
            try:
                max_price = float(price_match.group(1))
            except ValueError:
                pass

        # Extract category
        category = None
        if any(w in lower for w in ["camera", "lens", "dslr", "photography"]):
            category = "photography"
        elif any(w in lower for w in ["tent", "camp", "trek", "sports"]):
            category = "sports-equipment"
        elif any(w in lower for w in ["tool", "drill"]):
            category = "tools"
        elif any(w in lower for w in ["furniture", "chair", "table"]):
            category = "furniture"
        elif any(w in lower for w in ["electronics", "laptop", "monitor", "console", "ps5"]):
            category = "electronics"

        # Extract city / area
        city = None
        if "indiranagar" in lower or "koramangala" in lower or "bangalore" in lower or "bengaluru" in lower:
            city = "Bangalore"
        elif "mumbai" in lower:
            city = "Mumbai"
        elif "delhi" in lower:
            city = "Delhi"
        elif location_context and "city" in location_context:
            city = location_context["city"]

        # Keywords: strip out filler conversational words
        clean_words = []
        stop_words = {
            "i", "need", "a", "an", "the", "find", "me", "looking", "for", "in", "at", "under", "below",
            "per", "day", "rent", "rental", "this", "weekend", "please", "show", "can", "you", "get"
        }
        for token in re.findall(r'\b[a-zA-Z0-9_-]+\b', lower):
            if token not in stop_words and not token.isdigit():
                clean_words.append(token)

        keyword = " ".join(clean_words) if clean_words else ""

        conversational_reply = (
            f"Here are the best matching available rentals for you"
            + (f" in {city}" if city else "")
            + (f" under ₹{int(max_price)}/day" if max_price else "")
            + ":"
        )

        return {
            "keyword": keyword,
            "category_slug": category,
            "max_price": max_price,
            "city": city,
            "conversational_reply": conversational_reply,
            "provider": "mock-gemini-offline"
        }

    def rag_query(
        self,
        question: str,
        context_chunks: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        text = (question or "").strip()
        lower = text.lower()

        # Guardrail check (TC-09): If question is out of scope / unrelated to policies or no chunks provided
        unrelated_topics = ["stock", "weather", "poem", "recipe", "song", "president", "crypto", "joke", "capital of"]
        if any(topic in lower for topic in unrelated_topics) or not context_chunks:
            return {
                "answer": (
                    "I am sorry, but I do not have enough verified Rentora policy information to answer that question. "
                    "Please refer to the Rentora Help Center or reach out to Trust & Safety support."
                ),
                "citations": [],
                "abstain": True,
                "provider": "mock-gemini-offline"
            }

        # Match relevant chunks
        matched_chunks = []
        for chunk in context_chunks:
            chunk_text = (chunk.get("chunk_text") or "").lower()
            section = (chunk.get("section_title") or "").lower()
            # check word overlap
            query_tokens = [w for w in re.findall(r'\b[a-z]{4,}\b', lower)]
            if any(token in chunk_text or token in section for token in query_tokens):
                matched_chunks.append(chunk)

        if not matched_chunks:
            # If no chunk matches the question
            return {
                "answer": (
                    "I am unable to find specific Rentora policy documentation regarding this inquiry. "
                    "Please check our Terms of Service or contact support for clarification."
                ),
                "citations": [],
                "abstain": True,
                "provider": "mock-gemini-offline"
            }

        # Build grounded response with explicit citations
        citations = [c.get("citation_reference", "Rentora Terms") for c in matched_chunks]
        primary_chunk = matched_chunks[0]

        answer = (
            f"According to Rentora policy, {primary_chunk.get('chunk_text')} "
            f"Refer to {primary_chunk.get('citation_reference')} for complete terms."
        )

        return {
            "answer": answer,
            "citations": list(dict.fromkeys(citations)),
            "abstain": False,
            "provider": "mock-gemini-offline"
        }

    def generate_recommendations(
        self,
        user_context: Dict[str, Any],
        candidates: List[Dict[str, Any]]
    ) -> List[str]:
        if not candidates:
            return []
        # Return candidate IDs in order
        return [str(c.get("product_id") or c.get("id")) for c in candidates if c.get("product_id") or c.get("id")]
