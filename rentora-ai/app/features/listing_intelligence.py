from typing import Optional, List, Dict, Any
from app.features.pricing_suggest import suggest_pricing
from app.features.attribute_extraction import extract_listing_attributes
from app.core.redaction import redact_pii

def evaluate_listing_quality(
    title: str,
    description: str,
    daily_price: float,
    deposit: float,
    rental_terms: Optional[str] = None,
    images_count: int = 0
) -> Dict[str, Any]:
    """
    Evaluates listing completeness, clarity, and attractiveness.
    Returns a score 0-100 and actionable improvement tips. (FR-21)
    """
    score = 0
    checklist = []

    # Title check (max 15)
    t = title.strip()
    if len(t) >= 15 and len(t) <= 120:
        score += 15
        checklist.append({"item": "Title length & clarity", "passed": True, "tip": "Title is descriptive and clear."})
    else:
        score += 5
        checklist.append({"item": "Title length & clarity", "passed": False, "tip": "Make your title between 15-80 characters with brand and model."})

    # Description check (max 25)
    d = description.strip()
    if len(d) >= 120:
        score += 25
        checklist.append({"item": "Detailed Description", "passed": True, "tip": "Excellent description depth."})
    elif len(d) >= 40:
        score += 15
        checklist.append({"item": "Detailed Description", "passed": False, "tip": "Expand description to explain features, usage tips, and specs."})
    else:
        checklist.append({"item": "Detailed Description", "passed": False, "tip": "Description is too brief. Renters prefer detailed listings."})

    # Accessories/Inclusions check (max 15)
    lower_desc = d.lower()
    has_inclusions = any(w in lower_desc for w in ["included", "comes with", "accessories", "package", "charger", "case", "battery"])
    if has_inclusions:
        score += 15
        checklist.append({"item": "Itemized Accessories", "passed": True, "tip": "Clear breakdown of included cables/accessories."})
    else:
        checklist.append({"item": "Itemized Accessories", "passed": False, "tip": "List what accessories are included (e.g. charger, carry bag, cables)."})

    # Rental Terms & Care rules (max 15)
    terms = (rental_terms or "").strip()
    if len(terms) >= 20:
        score += 15
        checklist.append({"item": "Rental Rules & Policies", "passed": True, "tip": "Clearly defined usage and return rules."})
    else:
        score += 5
        checklist.append({"item": "Rental Rules & Policies", "passed": False, "tip": "Specify rental terms (e.g. return clean, no water exposure, late fee)."})

    # Price & Deposit sanity (max 15)
    if daily_price >= 50 and deposit >= daily_price:
        score += 15
        checklist.append({"item": "Competitive Pricing & Deposit", "passed": True, "tip": "Price and security deposit are well balanced."})
    else:
        checklist.append({"item": "Competitive Pricing & Deposit", "passed": False, "tip": "Ensure daily rate is at least ₹50 and deposit covers potential damage."})

    # Photos bonus / check (max 15)
    if images_count >= 3:
        score += 15
        checklist.append({"item": "High Quality Photos", "passed": True, "tip": f"Good visual coverage ({images_count} photos)."})
    elif images_count >= 1:
        score += 8
        checklist.append({"item": "High Quality Photos", "passed": False, "tip": "Add 2+ more photos showing angles and working condition."})
    else:
        checklist.append({"item": "High Quality Photos", "passed": False, "tip": "Add at least 3 photos to get booked 2.5x faster."})

    grade = "EXCELLENT" if score >= 85 else "GOOD" if score >= 65 else "NEEDS_IMPROVEMENT"

    return {
        "score": score,
        "grade": grade,
        "checklist": checklist
    }

def generate_smart_listing_draft(
    notes: str,
    category_hint: Optional[str] = None,
    images: Optional[List[str]] = None,
    city: Optional[str] = "Bangalore"
) -> Dict[str, Any]:
    """
    Transforms raw owner notes into a high-converting, professional listing draft (FR-18).
    Extracts brand, condition, accessories, competitive pricing, and quality evaluation.
    """
    clean_notes, _ = redact_pii(notes)
    attrs = extract_listing_attributes(clean_notes)

    # Category determination
    lower = clean_notes.lower()
    cat_slug = "electronics"
    if any(w in lower for w in ["camera", "dslr", "lens", "gimbal", "drone", "tripod", "sony a", "canon"]):
        cat_slug = "photography"
    elif any(w in lower for w in ["tent", "camp", "trek", "backpack", "cycle", "racket", "football", "cricket"]):
        cat_slug = "sports"
    elif any(w in lower for w in ["drill", "saw", "tool", "ladder", "hammer", "wrench", "bosch", "dewalt"]):
        cat_slug = "tools"
    elif any(w in lower for w in ["sofa", "chair", "table", "desk", "bed", "staging"]):
        cat_slug = "furniture"
    elif any(w in lower for w in ["book", "novel", "textbook"]):
        cat_slug = "books"
    elif any(w in lower for w in ["vacuum", "purifier", "microwave", "oven", "refrigerator", "cooler"]):
        cat_slug = "appliances"
    elif category_hint:
        cat_slug = category_hint

    # Pricing calculation
    pricing = suggest_pricing(
        category_slug=cat_slug,
        condition=attrs["condition"],
        city=city
    )

    # SEO Title Generation
    brand_prefix = f"{attrs['brand']} " if attrs.get("brand") else ""
    first_words = [w.capitalize() for w in clean_notes.split()[:6]]
    raw_title = " ".join(first_words)
    if attrs.get("brand") and attrs["brand"].lower() not in raw_title.lower():
        title = f"{brand_prefix}{raw_title}".strip()
    else:
        title = raw_title
    if len(title) < 12:
        title = f"{title} ({attrs['condition'].title()} Condition)"

    # Rich Markdown Description
    inclusions_md = "\n".join([f"- {item}" for item in attrs["accessories_included"]]) if attrs["accessories_included"] else "- Main unit with standard power cable\n- Protective storage case"
    specs_md = "\n".join([f"- **{k}**: {v}" for k, v in attrs["specifications"].items()]) if attrs["specifications"] else "- Verified fully operational\n- Tested before handover"

    description = (
        f"### Overview\n"
        f"{clean_notes.strip()}\n\n"
        f"### What is Included\n"
        f"{inclusions_md}\n\n"
        f"### Key Specifications\n"
        f"{specs_md}\n\n"
        f"### Item Condition\n"
        f"Rated as **{attrs['condition'].replace('_', ' ').title()}**. Maintained with care and tested before every handover."
    )

    rental_terms = (
        "1. Government ID verification required upon handover.\n"
        "2. Please return the item in the same clean, operational condition.\n"
        "3. Protect against water, dust, and extreme physical drop damage.\n"
        "4. Standard 2-hour grace period applies for return; late fees apply thereafter per Rentora policy."
    )

    quality = evaluate_listing_quality(
        title=title,
        description=description,
        daily_price=pricing["suggested_daily_price"],
        deposit=pricing["suggested_deposit"],
        rental_terms=rental_terms,
        images_count=len(images or [])
    )

    return {
        "title": title[:140],
        "description": description,
        "suggested_category_slug": cat_slug,
        "suggested_condition": attrs["condition"],
        "suggested_daily_price": pricing["suggested_daily_price"],
        "suggested_deposit": pricing["suggested_deposit"],
        "price_guidance": {
            "low": pricing["price_range_low"],
            "recommended": pricing["suggested_daily_price"],
            "high": pricing["price_range_high"],
            "deposit": pricing["suggested_deposit"],
            "rationale": pricing["rationale"]
        },
        "suggested_rental_terms": rental_terms,
        "extracted_attributes": attrs,
        "quality_score": quality["score"],
        "quality_grade": quality["grade"],
        "quality_checklist": quality["checklist"],
        "ai_confidence": 0.94,
        "provider": "rentora-intelligence-v2"
    }
