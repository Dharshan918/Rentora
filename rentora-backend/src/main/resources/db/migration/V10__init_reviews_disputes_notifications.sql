-- =========================================================================
-- Flyway Migration V10: Reviews, Disputes & Notifications
-- Covers FR-13 (Reviews & Ratings), FR-14 (Disputes), FR-15 (Notifications), FR-21 (Admin)
-- =========================================================================

-- 1. Reciprocal Reviews & Ratings
CREATE TABLE IF NOT EXISTS reviews (
    review_id UUID PRIMARY KEY,
    booking_id UUID NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    review_type VARCHAR(30) NOT NULL CHECK (review_type IN ('RENTER_TO_OWNER', 'OWNER_TO_RENTER')),
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_booking_reviewer UNIQUE (booking_id, reviewer_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON reviews(reviewee_id);

-- 2. Rental Handover & Damage Disputes
CREATE TABLE IF NOT EXISTS disputes (
    dispute_id UUID PRIMARY KEY,
    booking_id UUID NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
    initiator_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    respondent_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    claim_amount NUMERIC(12, 2) NOT NULL CHECK (claim_amount >= 0),
    dispute_reason TEXT NOT NULL,
    dispute_category VARCHAR(50) NOT NULL CHECK (dispute_category IN ('DAMAGE', 'LATE_RETURN', 'WEAR_AND_TEAR', 'MISSING_ACCESSORY', 'OTHER')),
    evidence_urls TEXT DEFAULT '[]',
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'PROPOSED', 'RESOLVED', 'DISMISSED')),
    deduction_amount NUMERIC(12, 2) DEFAULT 0.00,
    refund_amount NUMERIC(12, 2) DEFAULT 0.00,
    resolution_notes TEXT,
    resolved_by UUID REFERENCES users(user_id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_disputes_booking_id ON disputes(booking_id);
CREATE INDEX IF NOT EXISTS idx_disputes_initiator_id ON disputes(initiator_id);
CREATE INDEX IF NOT EXISTS idx_disputes_status ON disputes(status);

-- 3. In-App Notifications Center
CREATE TABLE IF NOT EXISTS notifications (
    notification_id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('BOOKING_UPDATE', 'PAYMENT_RECEIVED', 'DISPUTE_ALERT', 'REVIEW_REQUEST', 'SYSTEM')),
    target_url VARCHAR(255),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
