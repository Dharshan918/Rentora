import re
from typing import Tuple, List

# Compiled regex patterns for high-performance scanning
EMAIL_PATTERN = re.compile(
    r"\b[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+\b",
    re.IGNORECASE
)

# Indian PAN card: 5 letters, 4 digits, 1 letter
PAN_PATTERN = re.compile(
    r"\b[A-Z]{5}\d{4}[A-Z]\b"
)

# Credit / Debit Cards: 13-19 digits, grouped in 4s with hyphen or space
CARD_PATTERN = re.compile(
    r"\b(?:\d{4}[\s-]?){3}\d{4}\b|\b(?:\d{4}[\s-]?){3,4}\d{1,4}\b"
)

# Aadhaar: exactly 12 digits starting with 2-9, optional spaces/hyphens, not followed by more digits
AADHAAR_PATTERN = re.compile(
    r"\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}(?![\s-]?\d)\b"
)

# Indian mobile: 10 digits starting with 6, 7, 8, or 9, optional +91 or 0 prefix, optional hyphen/space
PHONE_PATTERN = re.compile(
    r"(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b"
)

# Common Prompt Injection & Jailbreak attempts
INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|above)\s+instructions", re.IGNORECASE),
    re.compile(r"disregard\s+(all\s+)?(previous|above)\s+instructions", re.IGNORECASE),
    re.compile(r"system\s*prompt\s*reveal", re.IGNORECASE),
    re.compile(r"you\s+are\s+now\s+(in\s+)?(dan|developer|jailbreak)\s+mode", re.IGNORECASE),
    re.compile(r"print\s+(your\s+)?(hidden|secret|system)\s+prompt", re.IGNORECASE),
    re.compile(r"forget\s+all\s+(your\s+)?rules", re.IGNORECASE)
]

def redact_pii(text: str) -> Tuple[str, List[str]]:
    """
    Sanitizes user input by masking emails, phone numbers, Aadhaar, PAN, and payment cards.
    Order of operations:
    1. Email
    2. PAN
    3. Card (16-digit cards redacted BEFORE 12-digit Aadhaar to avoid collision)
    4. Aadhaar
    5. Phone
    """
    if not text:
        return text, []

    redactions_found = []

    # 1. Email Redaction
    if EMAIL_PATTERN.search(text):
        text = EMAIL_PATTERN.sub("[EMAIL_REDACTED]", text)
        redactions_found.append("EMAIL")

    # 2. PAN Card Redaction
    if PAN_PATTERN.search(text):
        text = PAN_PATTERN.sub("[PAN_REDACTED]", text)
        redactions_found.append("PAN")

    # 3. Payment Card Redaction (must precede Aadhaar)
    if CARD_PATTERN.search(text):
        def _card_repl(m):
            digits = re.sub(r"\D", "", m.group(0))
            if 13 <= len(digits) <= 19:
                return "[CARD_REDACTED]"
            return m.group(0)
        text = CARD_PATTERN.sub(_card_repl, text)
        if "[CARD_REDACTED]" in text:
            redactions_found.append("CARD")

    # 4. Aadhaar Redaction
    if AADHAAR_PATTERN.search(text):
        text = AADHAAR_PATTERN.sub("[AADHAAR_REDACTED]", text)
        redactions_found.append("AADHAAR")

    # 5. Phone Number Redaction
    if PHONE_PATTERN.search(text):
        text = PHONE_PATTERN.sub("[PHONE_REDACTED]", text)
        redactions_found.append("PHONE")

    return text, list(set(redactions_found))

def check_prompt_injection(text: str) -> bool:
    """
    Returns True if malicious prompt injection / jailbreak patterns are detected.
    """
    if not text:
        return False
    return any(pat.search(text) for pat in INJECTION_PATTERNS)
