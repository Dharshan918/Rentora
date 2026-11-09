import re
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field

class RiskSignal(BaseModel):
    code: str
    severity: str  # LOW, MEDIUM, HIGH, CRITICAL
    description: str

class RiskEvaluationReport(BaseModel):
    risk_score: float = Field(..., ge=0.0, le=1.0)
    risk_level: str  # LOW, MEDIUM, HIGH, CRITICAL
    signals: List[RiskSignal] = Field(default_factory=list)
    recommended_action: str  # ALLOW, STEP_UP_KYC, MANUAL_REVIEW, BLOCK
    explanation: str
    autonomous_action_permitted: bool = False  # Strictly advisory invariant (FR-28)
    disclaimer: str = "Risk evaluation is advisory. Account action requires human admin or policy-based verification."

def evaluate_fraud_risk(
    user_id: Optional[str] = None,
    account_age_days: int = 30,
    is_kyc_verified: bool = True,
    recent_booking_count_1h: int = 0,
    recent_booking_count_24h: int = 1,
    cart_replacement_value: float = 0.0,
    ip_country: str = "IN",
    user_country: str = "IN",
    billing_city: Optional[str] = None,
    delivery_city: Optional[str] = None,
    unpaid_dispute_count: int = 0,
    failed_payment_attempts: int = 0
) -> RiskEvaluationReport:
    """
    Evaluates multi-factor transaction and user risk signals (FR-28).
    Maintains zero-autonomous invariant (autonomous_action_permitted: False).
    """
    score = 0.05
    signals: List[RiskSignal] = []

    # 1. KYC Identity Verification Signals
    if not is_kyc_verified:
        if cart_replacement_value > 25000:
            score += 0.35
            signals.append(RiskSignal(
                code="UNVERIFIED_KYC_HIGH_VALUE",
                severity="HIGH",
                description="User is unverified but requesting high-value rental inventory (> ₹25,000)."
            ))
        else:
            score += 0.15
            signals.append(RiskSignal(
                code="UNVERIFIED_KYC",
                severity="MEDIUM",
                description="Government KYC has not been completed."
            ))

    # 2. Account Age vs High-Value Velocity
    if account_age_days < 3:
        if cart_replacement_value > 40000:
            score += 0.35
            signals.append(RiskSignal(
                code="NEW_ACCOUNT_EXTREME_VALUE",
                severity="HIGH",
                description="Account created less than 3 days ago attempting to book items valued over ₹40,000."
            ))
        elif cart_replacement_value > 15000:
            score += 0.15
            signals.append(RiskSignal(
                code="NEW_ACCOUNT_ELEVATED_VALUE",
                severity="MEDIUM",
                description="Account under 3 days old booking above-average value items."
            ))

    # 3. Velocity Spikes (Bookings within 1h and 24h)
    if recent_booking_count_1h >= 4:
        score += 0.40
        signals.append(RiskSignal(
            code="HOURLY_VELOCITY_SPIKE",
            severity="CRITICAL",
            description=f"Unusual surge: {recent_booking_count_1h} bookings initiated within 1 hour."
        ))
    elif recent_booking_count_1h >= 2:
        score += 0.15
        signals.append(RiskSignal(
            code="ELEVATED_HOURLY_VELOCITY",
            severity="MEDIUM",
            description=f"Multiple rapid bookings: {recent_booking_count_1h} bookings in 1 hour."
        ))

    if recent_booking_count_24h > 8:
        score += 0.25
        signals.append(RiskSignal(
            code="DAILY_VELOCITY_SPIKE",
            severity="HIGH",
            description=f"High daily volume: {recent_booking_count_24h} bookings in 24 hours."
        ))

    # 4. Geolocation & Country Mismatch
    if ip_country.upper() != user_country.upper():
        score += 0.30
        signals.append(RiskSignal(
            code="CROSS_BORDER_GEO_MISMATCH",
            severity="HIGH",
            description=f"Client IP country ({ip_country}) does not match registered country ({user_country})."
        ))

    # 5. City Mismatch between Billing and Delivery
    if billing_city and delivery_city:
        if billing_city.strip().lower() != delivery_city.strip().lower():
            score += 0.10
            signals.append(RiskSignal(
                code="BILLING_DELIVERY_CITY_MISMATCH",
                severity="LOW",
                description=f"Delivery city ({delivery_city}) differs from billing city ({billing_city})."
            ))

    # 6. Negative History (Past Unpaid Disputes & Failed Payments)
    if unpaid_dispute_count > 0:
        score += 0.35 * unpaid_dispute_count
        signals.append(RiskSignal(
            code="UNRESOLVED_DISPUTES",
            severity="HIGH",
            description=f"User has {unpaid_dispute_count} past unresolved damage or payment disputes."
        ))

    if failed_payment_attempts >= 3:
        score += 0.20
        signals.append(RiskSignal(
            code="REPEATED_PAYMENT_FAILURES",
            severity="MEDIUM",
            description=f"{failed_payment_attempts} failed payment attempts recorded recently."
        ))

    # Clamp risk score to [0.0, 1.0]
    final_score = round(min(1.0, max(0.0, score)), 2)

    # Classify Risk Level and Action
    if final_score >= 0.80:
        risk_level = "CRITICAL"
        action = "BLOCK"
        explanation = "Critical risk indicators detected across velocity, identity, and past disputes. Transaction flagged for manual fraud supervisor review."
    elif final_score >= 0.55:
        risk_level = "HIGH"
        action = "MANUAL_REVIEW"
        explanation = "Elevated risk signals detected. Requires manual admin sign-off or biometric identity step-up verification before equipment release."
    elif final_score >= 0.30:
        risk_level = "MEDIUM"
        action = "STEP_UP_KYC"
        explanation = "Moderate risk factors observed. Recommend completing Government ID verification or higher security deposit."
    else:
        risk_level = "LOW"
        action = "ALLOW"
        explanation = "Low risk profile. Account and transaction parameters align with normal marketplace usage."

    return RiskEvaluationReport(
        risk_score=final_score,
        risk_level=risk_level,
        signals=signals,
        recommended_action=action,
        explanation=explanation,
        autonomous_action_permitted=False
    )
