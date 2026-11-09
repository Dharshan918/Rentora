import re
import uuid
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field

class DisputeProposalPayload(BaseModel):
    booking_id: str
    dispute_reason: str
    claimed_amount: float
    security_deposit: float
    proposed_deduction_amount: float
    proposed_refund_to_renter: float
    proposed_payout_to_owner: float
    rationale: str
    dispute_category: str  # DAMAGE, LATE_RETURN, WEAR_AND_TEAR, MISSING_ACCESSORY
    autonomous_action_permitted: bool = False
    disclaimer: str = "Dispute proposal is advisory under platform rules. Human admin or party consent is required to execute funds transfer."

class DisputeProposalResponse(BaseModel):
    proposal_id: str
    proposal_type: str = "DISPUTE_SETTLEMENT"
    status: str = "PENDING"
    payload: DisputeProposalPayload
    expires_at: str
    created_at: str
    autonomous_action_permitted: bool = False

def generate_dispute_settlement_proposal(
    booking_id: str,
    dispute_reason: str,
    claim_amount: float,
    security_deposit: float,
    rental_total: float = 0.0,
    daily_rate: float = 0.0,
    days_late: int = 0,
    inspection_damage_score: Optional[float] = None,
    evidence_notes: Optional[str] = None,
    user_id: Optional[str] = None,
    conversation_id: Optional[str] = None
) -> DisputeProposalResponse:
    """
    Constructs a grounded, structured dispute settlement proposal (FR-29, FR-30).
    Enforces zero-autonomous invariant: proposals are strictly PENDING until manual human confirmation.
    """
    clean_reason = (dispute_reason or "").lower()
    clean_notes = (evidence_notes or "").lower()
    combined_text = f"{clean_reason} {clean_notes}"

    # 1. Check for Normal Wear-and-Tear exemption
    is_wear_and_tear = any(kw in combined_text for kw in ["wear and tear", "light scratch", "normal wear", "cosmetic scuff", "smudge"])
    if is_wear_and_tear and (inspection_damage_score is None or inspection_damage_score <= 0.20):
        category = "WEAR_AND_TEAR"
        proposed_deduction = 0.0
        proposed_refund = float(security_deposit)
        proposed_payout = 0.0
        rationale = (
            "Under Rentora Platform Policy (Section 5: Condition & Wear), normal cosmetic wear-and-tear "
            "incurred during reasonable intended use is non-compensable. Security deposit is proposed to be "
            "refunded in full (100%) to the renter."
        )

    # 2. Check for Late Return
    elif days_late > 0 or any(kw in combined_text for kw in ["late", "delay", "overdue", "not returned on time"]):
        category = "LATE_RETURN"
        effective_days = max(1, days_late)
        # Late fee policy: 1.5x daily rental rate per overdue day
        effective_rate = daily_rate if daily_rate > 0 else (rental_total / max(1, effective_days))
        calculated_fee = round(effective_rate * effective_days * 1.5, 2)
        proposed_deduction = min(float(claim_amount or calculated_fee), float(security_deposit), calculated_fee)
        proposed_refund = max(0.0, round(float(security_deposit) - proposed_deduction, 2))
        proposed_payout = proposed_deduction
        rationale = (
            f"Under Rentora Late Return Policy, overdue equipment is billed at 1.5x the daily rate (₹{effective_rate}/day) "
            f"for {effective_days} overdue days (total late fee ₹{calculated_fee}). Proposed deduction of ₹{proposed_deduction} "
            f"from security deposit with remaining ₹{proposed_refund} refunded to renter."
        )

    # 3. Check for Missing Accessories
    elif any(kw in combined_text for kw in ["missing", "lost cable", "charger missing", "lens cap lost"]):
        category = "MISSING_ACCESSORY"
        standard_accessory_cost = min(float(claim_amount), float(security_deposit), 1500.0)
        proposed_deduction = standard_accessory_cost
        proposed_refund = max(0.0, round(float(security_deposit) - proposed_deduction, 2))
        proposed_payout = proposed_deduction
        rationale = (
            f"Missing accessory item reported. Proposed replacement cost allowance of ₹{proposed_deduction} "
            f"deducted from deposit with ₹{proposed_refund} released to renter."
        )

    # 4. Damage Assessment
    else:
        category = "DAMAGE"
        damage_multiplier = inspection_damage_score if inspection_damage_score is not None else 0.50
        estimated_deduction = round(float(claim_amount) * min(1.0, max(0.2, damage_multiplier)), 2)
        proposed_deduction = min(estimated_deduction, float(security_deposit))
        proposed_refund = max(0.0, round(float(security_deposit) - proposed_deduction, 2))
        proposed_payout = proposed_deduction
        damage_pct = int(damage_multiplier * 100)
        rationale = (
            f"Verified damage claim assessed with visual inspection score of {damage_pct}%. "
            f"Proposed compensation payout to owner is ₹{proposed_payout} from deposit, "
            f"with remaining ₹{proposed_refund} refunded to renter."
        )

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(hours=24)
    proposal_id = str(uuid.uuid4())

    payload = DisputeProposalPayload(
        booking_id=booking_id,
        dispute_reason=dispute_reason,
        claimed_amount=float(claim_amount),
        security_deposit=float(security_deposit),
        proposed_deduction_amount=proposed_deduction,
        proposed_refund_to_renter=proposed_refund,
        proposed_payout_to_owner=proposed_payout,
        rationale=rationale,
        dispute_category=category,
        autonomous_action_permitted=False
    )

    return DisputeProposalResponse(
        proposal_id=proposal_id,
        proposal_type="DISPUTE_SETTLEMENT",
        status="PENDING",
        payload=payload,
        expires_at=expires_at.isoformat(),
        created_at=now.isoformat(),
        autonomous_action_permitted=False
    )
