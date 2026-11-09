import re
from typing import Dict, Any, List

KNOWN_BRANDS = [
    "Sony", "Canon", "Nikon", "Apple", "Dell", "HP", "Lenovo", "Asus", "Bose", 
    "Sennheiser", "GoPro", "DJI", "Bosch", "DeWalt", "Makita", "Quechua", 
    "Decathlon", "Coleman", "Shimano", "Yamaha", "Fender", "Samsung", "LG"
]

ACCESSORY_KEYWORDS = [
    "charger", "cable", "battery", "batteries", "lens", "case", "bag", "strap", 
    "tripod", "mount", "sd card", "memory card", "remote", "adapter", "stand", 
    "box", "manual", "helmet", "lock", "drill bit", "bits", "tent pegs"
]

def extract_listing_attributes(notes: str) -> Dict[str, Any]:
    """
    Extracts structured technical attributes, brand, model, accessories,
    and condition signals from raw unstructured owner notes. (FR-20)
    """
    text = notes.strip()
    lower = text.lower()

    # 1. Detect Brand
    detected_brand = None
    for brand in KNOWN_BRANDS:
        pattern = r"\b" + re.escape(brand.lower()) + r"\b"
        if re.search(pattern, lower):
            detected_brand = brand
            break

    # 2. Detect Condition
    condition = "GOOD"
    if any(w in lower for w in ["brand new", "sealed", "unopened", "never used"]):
        condition = "NEW"
    elif any(w in lower for w in ["like new", "pristine", "mint", "flawless", "barely used", "scratchless"]):
        condition = "LIKE_NEW"
    elif any(w in lower for w in ["fair", "wear", "scratches", "dents", "used heavily", "cosmetic wear"]):
        condition = "FAIR"

    # 3. Detect Accessories Included
    inclusions: List[str] = []
    for item in ACCESSORY_KEYWORDS:
        if item in lower:
            # Check if preceded by number like '2 batteries'
            match = re.search(r"(\d+\s*" + re.escape(item) + r"|\b" + re.escape(item) + r")", lower)
            if match:
                inclusions.append(match.group(0).title())
            else:
                inclusions.append(item.title())

    # De-duplicate inclusions
    inclusions = list(dict.fromkeys(inclusions))

    # 4. Extract Key Specifications (e.g. 4K, 24MP, 18V, 64GB, 2-person, etc.)
    specs: Dict[str, str] = {}
    spec_patterns = [
        (r"(\d+\s*(?:gb|tb))", "Storage / Memory"),
        (r"(\d+\s*(?:mp|megapixel))", "Resolution"),
        (r"(4k|1080p|full hd)", "Video Quality"),
        (r"(\d+\s*(?:v|volt))", "Power"),
        (r"(\d+[- ]person|\d+[- ]man)", "Capacity"),
        (r"(\d+\s*(?:mm|inch))", "Dimensions / Lens Focal")
    ]
    for pattern, label in spec_patterns:
        m = re.search(pattern, lower)
        if m:
            specs[label] = m.group(1).upper()

    return {
        "brand": detected_brand,
        "condition": condition,
        "accessories_included": inclusions,
        "specifications": specs,
        "inclusions_count": len(inclusions)
    }
