import re
import json
import uuid
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.redaction import redact_pii, check_prompt_injection
from app.providers.factory import get_llm_provider
from app.rag.retriever import hybrid_retrieve
from app.db.models import AiKnowledgeChunk

OUT_OF_DOMAIN_KEYWORDS = [
    "cook", "recipe", "pasta", "nuclear", "weapon", "president",
    "weather", "crypto", "bitcoin", "stock market", "movie", "song"
]

DEFAULT_POLICY_SEEDS = [
    {
        "title": "Cancellation & Refund Policy",
        "category": "CANCELLATION",
        "content": "Renters who cancel a confirmed reservation at least 24 hours prior to scheduled start receive a 100% full refund of all rental fees and deposits. If cancelled between 12 and 24 hours before start, a 50% rental fee refund applies while deposit is 100% returned. Cancellations under 12 hours or post-start are non-refundable for the rental fee.",
        "citation_reference": "Cancellation Policy §1.1"
    },
    {
        "title": "Owner Cancellation Policy",
        "category": "CANCELLATION",
        "content": "If an item owner cancels a confirmed booking, the renter receives an immediate 100% full refund of all charges plus a ₹500 platform credit voucher. The owner incurs a cancellation strike on their profile.",
        "citation_reference": "Cancellation Policy §2.1"
    },
    {
        "title": "Security Deposit & Damage Claims",
        "category": "DEPOSIT",
        "content": "Security deposits are held securely in Rentora escrow. Normal wear and tear resulting from reasonable customary usage (superficial micro-scuffs, minor sensor dust) is NOT deductible from deposits. Real damage (cracks, liquid damage, missing parts) is actionable. Owners have 7 days from item return to submit damage claims with timestamped handover photos.",
        "citation_reference": "Deposit Policy §2.1"
    },
    {
        "title": "Late Returns & Overstay Fees",
        "category": "LATE_RETURN",
        "content": "Rentora provides a mandatory 1-hour grace period beyond the scheduled return time with zero late fees. For delays between 1 and 6 hours without prior extension, renters are billed the pro-rata hourly rate. If returned more than 6 hours late without approval, the renter is billed the full daily rental rate plus a 20% late disruption fee deducted from the security deposit.",
        "citation_reference": "Late Return Policy §1.1"
    },
    {
        "title": "KYC & Identity Verification",
        "category": "KYC",
        "content": "Government ID verification (Aadhaar, Passport, or Driving License) is mandatory for all rentals where item market value exceeds ₹25,000 or security deposit exceeds ₹10,000. Rentora automatically masks sensitive numbers (first 8 digits of Aadhaar) before encrypted storage.",
        "citation_reference": "KYC Policy §1.1"
    },
    {
        "title": "Dispute Escalation & Arbitration",
        "category": "DISPUTES",
        "content": "Either owner or renter may open a formal dispute within 72 hours of rental completion for issues regarding condition, damage, or fees. Rentora Trust & Safety acts as neutral arbitrator, reviewing check-in and check-out photos, and issues a binding resolution within 5 business days.",
        "citation_reference": "Disputes Policy §1.1"
    }
]

async def answer_policy_rag(
    question: str,
    category_hint: Optional[str] = None,
    context_chunks: Optional[List[Dict[str, Any]]] = None,
    db: Optional[Session] = None
) -> Dict[str, Any]:
    trace_id = f"rag-{uuid.uuid4().hex[:12]}"

    # 1. Prompt Injection Defense
    if check_prompt_injection(question):
        return {
            "answer": "I am the Rentora Policy Assistant. I can only provide factual, verified information regarding Rentora rental terms, security deposits, cancellations, and damage policies.",
            "citations": [],
            "abstain": True,
            "provider": "rentora-guardrails",
            "trace_id": trace_id
        }

    # 2. Out-of-Domain Filter (Honest Abstention)
    q_lower = question.lower()
    if any(ood in q_lower for ood in OUT_OF_DOMAIN_KEYWORDS):
        return {
            "answer": "I do not have enough verified Rentora policy information to answer that question. I can only assist with Rentora equipment rentals, deposits, cancellations, damage claims, and platform policies.",
            "citations": [],
            "abstain": True,
            "provider": "rentora-guardrails",
            "trace_id": trace_id
        }

    # 3. PII Redaction
    sanitized_q, _ = redact_pii(question)

    # 4. Gather Knowledge Candidates
    candidates: List[Dict[str, Any]] = []
    if context_chunks and len(context_chunks) > 0:
        candidates = context_chunks
    elif db is not None:
        try:
            db_query = db.query(AiKnowledgeChunk)
            if category_hint:
                db_query = db_query.filter(AiKnowledgeChunk.category == category_hint.upper())
            db_chunks = db_query.limit(30).all()
            for ch in db_chunks:
                candidates.append({
                    "chunk_id": str(ch.chunk_id),
                    "title": ch.title,
                    "category": ch.category,
                    "content": ch.content,
                    "citation_reference": ch.citation_reference,
                    "embedding": ch.embedding
                })
        except Exception:
            candidates = []

    if not candidates:
        candidates = DEFAULT_POLICY_SEEDS

    # 5. Hybrid Retrieval with RRF
    provider = get_llm_provider()
    query_vector = await provider.generate_embedding(sanitized_q)
    
    # Pre-generate embeddings for any seed candidate that lacks one
    for c in candidates:
        if not c.get("embedding"):
            c_text = (c.get("content") or c.get("chunk_text") or "")
            c["embedding"] = await provider.generate_embedding(c_text[:300])

    retrieved = hybrid_retrieve(
        query=sanitized_q,
        query_vector=query_vector,
        candidate_chunks=candidates,
        top_k=4,
        min_score=0.015
    )

    # 6. Check Relevance & Minimum Confidence
    if not retrieved:
        return {
            "answer": "I do not have enough verified Rentora policy information to answer that question. Please consult Rentora's official Terms of Service or contact support.",
            "citations": [],
            "abstain": True,
            "provider": provider.provider_name,
            "trace_id": trace_id
        }

    # 7. Build Grounded Context Prompt
    context_text = "\n\n".join([
        f"[{ch.get('citation_reference')}]:\n{ch.get('content') or ch.get('chunk_text')}"
        for ch in retrieved
    ])

    system_instruction = (
        "You are Rentora's verified Policy & Trust Assistant. Answer the question STRICTLY using only the provided policy excerpts. "
        "Cite the relevant policy section in square brackets (e.g. [Cancellation Policy §1.1] or [Deposit Policy §2.1]). "
        "Never invent, assume, or fabricate any rules, timeframes, or penalty figures. "
        "If the answer cannot be determined with complete certainty from the excerpts, output ABSTAIN with a polite explanation."
    )

    user_prompt = (
        f"POLICY EXCERPTS:\n{context_text}\n\n"
        f"USER QUESTION: {sanitized_q}\n\n"
        "Please provide a clear, concise answer citing the exact sections above."
    )

    llm_resp = await provider.generate_text(
        prompt=user_prompt,
        system_prompt=system_instruction,
        temperature=0.1
    )

    reply_text = llm_resp.text.strip()

    # 8. Post-generation Grounding & Citation Validation
    if "ABSTAIN" in reply_text.upper() or "DO NOT HAVE ENOUGH" in reply_text.upper():
        return {
            "answer": "I do not have enough verified Rentora policy information to answer that question. Please contact Rentora Trust & Safety support.",
            "citations": [],
            "abstain": True,
            "provider": llm_resp.provider,
            "trace_id": trace_id
        }

    # Extract all citations mentioned in square brackets
    cited = list(set(re.findall(r"\[([^\]]+)\]", reply_text)))
    
    # Filter citations to only those present in retrieved excerpts
    valid_citations = []
    available_citations = {ch.get("citation_reference") for ch in retrieved}
    for c in cited:
        if any(c in av or av in c for av in available_citations):
            valid_citations.append(c)

    if not valid_citations and retrieved:
        # If model explained the policy but forgot square brackets, attach the primary matching citation
        valid_citations.append(retrieved[0].get("citation_reference"))

    return {
        "answer": reply_text,
        "citations": valid_citations,
        "abstain": False,
        "provider": llm_resp.provider,
        "trace_id": trace_id
    }
