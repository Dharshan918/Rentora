-- ==============================================================================
-- Migration V8: Change Request CR-01 Slice D Schema & Seed
-- Covers: FR-32 (Coupons & Promo Codes), FR-33 (Optional Delivery & Slots),
--         FR-36 (Waitlist & Vote to Launch)
-- ==============================================================================

-- 1. Coupons Table (FR-32)
CREATE TABLE IF NOT EXISTS coupons (
    coupon_id UUID PRIMARY KEY,
    code VARCHAR(32) NOT NULL UNIQUE,
    description VARCHAR(255),
    discount_type VARCHAR(16) DEFAULT 'PERCENT' NOT NULL, -- 'PERCENT' or 'FLAT'
    discount_value NUMERIC(10,2) NOT NULL,
    min_cart_value NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    max_discount NUMERIC(10,2),
    usage_limit INT DEFAULT 500 NOT NULL,
    used_count INT DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);

-- 2. Coupon Redemptions Table (FR-32)
CREATE TABLE IF NOT EXISTS coupon_redemptions (
    redemption_id UUID PRIMARY KEY,
    coupon_id UUID NOT NULL REFERENCES coupons(coupon_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    order_id UUID,
    discount_applied NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_user ON coupon_redemptions(user_id);

-- 3. Product Delivery Options Table (FR-33)
CREATE TABLE IF NOT EXISTS product_delivery_options (
    delivery_option_id UUID PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    delivery_available BOOLEAN DEFAULT FALSE NOT NULL,
    delivery_fee NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    max_radius_km INT DEFAULT 15 NOT NULL,
    same_day_cutoff_hour INT DEFAULT 14 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_product_delivery UNIQUE (product_id)
);

CREATE INDEX IF NOT EXISTS idx_product_delivery_pid ON product_delivery_options(product_id);

-- 4. Waitlist & Vote to Launch Table (FR-36)
CREATE TABLE IF NOT EXISTS waitlist_entries (
    entry_id UUID PRIMARY KEY,
    product_id UUID,
    category_slug VARCHAR(64),
    city VARCHAR(64) NOT NULL,
    user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    email VARCHAR(255),
    phone VARCHAR(32),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_waitlist_city_cat ON waitlist_entries(city, category_slug);
CREATE INDEX IF NOT EXISTS idx_waitlist_pid ON waitlist_entries(product_id);

-- ==============================================================================
-- Initial Seed Data for Slice D
-- ==============================================================================

-- Seed promotional coupons
INSERT INTO coupons (coupon_id, code, description, discount_type, discount_value, min_cart_value, max_discount, usage_limit, is_active)
VALUES 
    ('c1111111-1111-1111-1111-111111111111', 'WELCOME50', 'Welcome to Rentora - Flat ₹50 off platform fee', 'FLAT', 50.00, 200.00, 50.00, 1000, TRUE),
    ('c2222222-2222-2222-2222-222222222222', 'RENTORA10', '10% discount on orders above ₹1,000 (up to ₹300)', 'PERCENT', 10.00, 1000.00, 300.00, 500, TRUE),
    ('c3333333-3333-3333-3333-333333333333', 'FESTIVE15', 'Festive Special - 15% discount on bookings above ₹2,500', 'PERCENT', 15.00, 2500.00, 600.00, 200, TRUE);
