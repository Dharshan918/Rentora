from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional

class BaseLLMAdapter(ABC):
    @abstractmethod
    def generate_listing_draft(
        self,
        notes: str,
        category_hint: Optional[str] = None,
        images: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """Generate structured listing draft from unstructured notes/image hints (FR-16, UC-11)."""
        pass

    @abstractmethod
    def extract_search_intent(
        self,
        query: str,
        chat_history: Optional[List[Dict[str, str]]] = None,
        location_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Extract structured search filters from conversational query (FR-17, UC-12, TC-08)."""
        pass

    @abstractmethod
    def rag_query(
        self,
        question: str,
        context_chunks: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Generate grounded answer strictly citing policy context chunks, or abstain (FR-18, UC-13, TC-09)."""
        pass

    @abstractmethod
    def generate_recommendations(
        self,
        user_context: Dict[str, Any],
        candidates: List[Dict[str, Any]]
    ) -> List[str]:
        """Rank candidate products for the user (FR-19, UC-14)."""
        pass
