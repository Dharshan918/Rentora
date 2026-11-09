from typing import Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from app.features.fraud_risk import evaluate_fraud_risk, RiskEvaluationReport
from app.features.dispute_assistant import generate_dispute_settlement_proposal, DisputeProposalResponse

router = APIRouter(tags=["Trust, Safety & Fraud Defenses"])

class RiskEvaluationRequest(BaseModel):
    user_id: Optional[str] = None
    account_age_days: int = 30
    is_kyc_verified: bool = True
    recent_booking_count_1h: int = 0
    recent_booking_count_24h: int = 1
    cart_replacement_value: float = 0.0
    ip_country: str = "IN"
    user_country: str = "IN"
    billing_city: Optional[str] = None
    delivery_city: Optional[str] = None
    unpaid_dispute_count: int = 0
    failed_payment_attempts: int = 0

class DisputeProposalRequest(BaseModel):
    booking_id: str
    dispute_reason: str
    claim_amount: float
    security_deposit: float
    rental_total: float = 0.0
    daily_rate: float = 0.0
    days_late: int = 0
    inspection_damage_score: Optional[float] = None
    evidence_notes: Optional[str] = None
    user_id: Optional[str] = None
    conversation_id: Optional[str] = None

@router.post("/api/v1/safety/evaluate-risk", response_model=RiskEvaluationReport)
def evaluate_risk_endpoint(req: RiskEvaluationRequest):
    """
    Evaluates multi-factor transaction risk signals (FR-28).
    Strictly advisory only (autonomous_action_permitted: false).
    """
    try:
        return evaluate_fraud_risk(
            user_id=req.user_id,
            account_age_days=req.account_age_days,
            is_kyc_verified=req.is_kyc_verified,
            recent_booking_count_1h=req.recent_booking_count_1h,
            recent_booking_count_24h=req.recent_booking_count_24h,
            cart_replacement_value=req.cart_replacement_value,
            ip_country=req.ip_country,
            user_country=req.user_country,
            billing_city=req.billing_city,
            delivery_city=req.delivery_city,
            unpaid_dispute_count=req.unpaid_dispute_count,
            failed_payment_attempts=req.failed_payment_attempts
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to evaluate fraud risk: {str(e)}"
        )

@router.post("/api/v1/safety/dispute-proposal", response_model=DisputeProposalResponse)
def dispute_proposal_endpoint(req: DisputeProposalRequest):
    """
    Generates a structured, grounded dispute settlement proposal (FR-29, FR-30, TC-07).
    Status is strictly PENDING until manual user or admin confirmation.
    """
    try:
        return generate_dispute_settlement_proposal(
            booking_id=req.booking_id,
            dispute_reason=req.dispute_reason,
            claim_amount=req.claim_amount,
            security_deposit=req.security_deposit,
            rental_total=req.rental_total,
            daily_rate=req.daily_rate,
            days_late=req.days_late,
            inspection_damage_score=req.inspection_damage_score,
            evidence_notes=req.evidence_notes,
            user_id=req.user_id,
            conversation_id=req.conversation_id
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate dispute settlement proposal: {str(e)}"
        )
