from typing import Dict, Any, List
from app.rag.retriever import hybrid_retrieve
from app.rag.chunker import chunk_markdown_document
from app.rag.pipeline import DEFAULT_POLICY_SEEDS

CANONICAL_CONFLICT_RULES = [
    {
        "keywords": ["non-refundable", "non refundable", "keep deposit", "no deposit return", "forfeiture of the entire deposit"],
        "policy": "Security Deposits & Damage Assessment Policy (SEC-02)",
        "conflict": "Security deposits are 100% refundable within 24 hours of return if no verified damage occurred.",
        "severity": "HIGH",
        "action": "Ensure deposit terms state that deposits are refundable minus verified damage deductions."
    },
    {
        "keywords": ["no refund", "zero refund", "no cancellation refund", "cancellations are non-refundable"],
        "policy": "Cancellation & Refund Policy (REF-01)",
        "conflict": "Rentora mandates 100% refund for cancellations >48 hours before start, and 50% for 24-48 hours.",
        "severity": "HIGH",
        "action": "Align cancellation terms with Rentora's tiered refund policy."
    },
    {
        "keywords": ["no id", "kyc is optional", "skip verification", "no government id", "id not needed"],
        "policy": "Identity Verification & KYC Policy (KYC-01)",
        "conflict": "Government photo ID KYC is mandatory for all transactions above ₹2,000 and first-time renters.",
        "severity": "HIGH",
        "action": "Require government ID verification before physical item handover."
    },
    {
        "keywords": ["normal wear is charged", "minor scratches charged to deposit", "dust cleaning fee"],
        "policy": "Wear and Tear Standard (DAM-03)",
        "conflict": "Normal reasonable wear and tear cannot be deducted from renter security deposits.",
        "severity": "MEDIUM",
        "action": "Only verified structural or cosmetic damage exceeding normal wear can be deducted."
    }
]

def check_policy_conflict(
    title: str,
    content: str,
    category: str = "POLICY"
) -> Dict[str, Any]:
    """
    Checks proposed policy or rental rule text for contradictions against
    Rentora's canonical platform policies (FR-23, FR-24).
    """
    lower_text = f"{title.lower()} {content.lower()}"
    detected_conflicts: List[Dict[str, Any]] = []

    # 1. Rule-based conflict detection
    for rule in CANONICAL_CONFLICT_RULES:
        for kw in rule["keywords"]:
            if kw in lower_text:
                detected_conflicts.append({
                    "rule": rule["policy"],
                    "matched_phrase": kw,
                    "canonical_policy": rule["conflict"],
                    "severity": rule["severity"],
                    "recommended_action": rule["action"]
                })
                break

    # 2. Semantic retrieval overlap check
    related_chunks = hybrid_retrieve(query=title, query_vector=[], candidate_chunks=DEFAULT_POLICY_SEEDS, top_k=3, min_score=0.001)
    overlapping_citations = [c.get("citation_reference", "") for c in related_chunks if c.get("citation_reference")]

    has_conflict = len(detected_conflicts) > 0
    conflict_score = 0.85 if has_conflict else 0.05
    status = "REJECTED" if any(c["severity"] == "HIGH" for c in detected_conflicts) else "FLAGGED_FOR_REVIEW" if has_conflict else "APPROVED"

    return {
        "title": title,
        "has_conflict": has_conflict,
        "conflict_score": conflict_score,
        "status": status,
        "conflicts": detected_conflicts,
        "overlapping_citations": overlapping_citations,
        "preview_chunks_count": len(chunk_markdown_document(content, title)),
        "summary": "Policy conflicts detected with canonical rules. Please resolve before publishing." if has_conflict else "Policy draft aligns with Rentora canonical guidelines."
    }
