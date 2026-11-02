-- V7__cr01_slice_c_schema_and_seed.sql
-- Slice C: Product variants, tiered pricing, cart, and KYC document verification

CREATE TABLE IF NOT EXISTS product_variants (
    variant_id UUID PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    variant_name VARCHAR(100) NOT NULL,
    daily_price NUMERIC(12,2) NOT NULL,
    deposit NUMERIC(12,2) NOT NULL,
    description VARCHAR(255),
    display_order INT DEFAULT 0 NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product ON product_variants(product_id);

CREATE TABLE IF NOT EXISTS product_pricing_tiers (
    tier_id UUID PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    min_days INT NOT NULL,
    discount_percentage NUMERIC(5,2) NOT NULL,
    tier_label VARCHAR(50) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pricing_tiers_product ON product_pricing_tiers(product_id);

CREATE TABLE IF NOT EXISTS cart_items (
    cart_item_id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    variant_id UUID,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    damage_protection BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cart_items_user ON cart_items(user_id);

CREATE TABLE IF NOT EXISTS kyc_verifications (
    kyc_id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL,
    document_number_masked VARCHAR(50),
    front_image_url VARCHAR(255) NOT NULL,
    back_image_url VARCHAR(255),
    selfie_image_url VARCHAR(255),
    status VARCHAR(50) DEFAULT 'PENDING' NOT NULL,
    rejection_reason VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_kyc_verifications_user ON kyc_verifications(user_id);
