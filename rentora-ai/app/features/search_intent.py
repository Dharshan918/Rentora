import re
from typing import Optional, Dict, Any, List
from pydantic import BaseModel
from app.providers.factory import get_llm_provider
from app.prompts.system_prompts import SEARCH_INTENT_SYSTEM_PROMPT

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "bengaluru": "Bengaluru",
    "blr": "Bengaluru",
    "mumbai": "Mumbai",
    "bombay": "Mumbai",
    "delhi": "Delhi",
    "new delhi": "Delhi",
    "ncr": "Delhi",
    "hyderabad": "Hyderabad",
    "hyd": "Hyderabad",
    "chennai": "Chennai",
    "madras": "Chennai",
    "pune": "Pune",
    "kolkata": "Kolkata",
    "calcutta": "Kolkata"
}

CATEGORY_KEYWORDS = {
    "Camera & Lenses": ("camera-lenses", ["camera", "dslr", "lens", "gopro", "mirrorless", "sony alpha", "canon"]),
    "Gaming Consoles": ("gaming-consoles", ["ps5", "playstation", "xbox", "nintendo", "console", "controller"]),
    "Biking & Hiking Gears": ("biking-hiking-gears", ["tent", "camping", "trekking", "hiking", "cycle", "bicycle", "sleeping bag"]),
    "Home Appliance": ("home-appliance", ["fridge", "refrigerator", "washing machine", "microwave", "ac", "air conditioner"]),
    "Laptops / Computers": ("laptops-computers", ["laptop", "macbook", "computer", "desktop", "monitor"]),
    "Drones": ("drones", ["drone", "dji", "quadcopter"]),
    "Fitness & Sports": ("fitness-sports", ["treadmill", "dumbbell", "gym", "cricket", "badminton", "fitness"]),
    "Musical Instruments": ("musical-instruments", ["guitar", "keyboard", "piano", "violin", "drums", "tabla"]),
    "Medical Equipments": ("medical-equipments", ["wheelchair", "oxygen", "hospital bed", "walker", "nebulizer"]),
    "Furniture": ("furniture", ["sofa", "bed", "chair", "table", "wardrobe", "desk"])
}

class SearchIntent(BaseModel):
    query: str
    keywords: str
    category: Optional[str] = None
    category_slug: Optional[str] = None
    city: Optional[str] = None
    max_price: Optional[float] = None
    rental_days: Optional[int] = None
    intent_type: str = "PRODUCT_SEARCH"
    provider: str = "rule-based"

async def extract_search_intent(
    query: str,
    city_hint: Optional[str] = None
) -> SearchIntent:
    """
    Extracts structured marketplace search intent from natural language.
    Combines Gemini LLM structured JSON generation with resilient fallback logic.
    """
    q_lower = query.lower()

    # 1. Deterministic Extraction (Fast & reliable fallback)
    extracted_city = city_hint
    for alias, canonical in CITY_ALIASES.items():
        if re.search(rf"\b{alias}\b", q_lower):
            extracted_city = canonical
            break

    extracted_cat = None
    extracted_slug = None
    for cat_name, (slug, keywords) in CATEGORY_KEYWORDS.items():
        if any(kw in q_lower for kw in keywords):
            extracted_cat = cat_name
            extracted_slug = slug
            break

    max_price = None
    price_match = re.search(r"(?:under|below|budget|max|upto|within)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)", q_lower)
    if price_match:
        try:
            max_price = float(price_match.group(1).replace(",", ""))
        except ValueError:
            pass

    rental_days = None
    days_match = re.search(r"(\d+)\s*(?:day|days|din|naatkal)", q_lower)
    if days_match:
        rental_days = int(days_match.group(1))
    elif "week" in q_lower or "hafta" in q_lower:
        rental_days = 7
    elif "month" in q_lower or "mahina" in q_lower:
        rental_days = 30

    # Clean keywords (strip stop words, regional fillers, price phrases)
    clean_kw = re.sub(
        r"(?i)(i want to rent|i need|looking for|under|below|max|rs\.?|inr|₹|per day|for rent|din ke liye|rent pe|chahiye|thevai|vaadagai|\d+\s*(?:days?|weeks?|months?))",
        "",
        query
    ).strip()
    if extracted_city:
        clean_kw = re.sub(rf"(?i)\b{extracted_city}\b", "", clean_kw).strip()

    # If LLM provider is available, enrich with LLM extraction
    try:
        provider = get_llm_provider()
        llm_data = await provider.generate_json(
            prompt=f"Parse this rental search query: '{query}'",
            system_prompt=SEARCH_INTENT_SYSTEM_PROMPT
        )
        if llm_data and isinstance(llm_data, dict):
            if llm_data.get("category") and not extracted_cat:
                extracted_cat = llm_data["category"]
                for cat, (sl, _) in CATEGORY_KEYWORDS.items():
                    if cat.lower() == extracted_cat.lower():
                        extracted_slug = sl
                        break
            if llm_data.get("city") and not extracted_city:
                extracted_city = llm_data["city"]
            if llm_data.get("max_price") and not max_price:
                try:
                    max_price = float(llm_data["max_price"])
                except (ValueError, TypeError):
                    pass
            if llm_data.get("rental_days") and not rental_days:
                try:
                    rental_days = int(llm_data["rental_days"])
                except (ValueError, TypeError):
                    pass
            if llm_data.get("keywords"):
                clean_kw = llm_data["keywords"]
    except Exception:
        pass

    return SearchIntent(
        query=query,
        keywords=clean_kw or query,
        category=extracted_cat,
        category_slug=extracted_slug,
        city=extracted_city,
        max_price=max_price,
        rental_days=rental_days,
        intent_type="PRODUCT_SEARCH",
        provider="hybrid-intent-extractor"
    )
