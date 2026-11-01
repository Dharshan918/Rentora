-- V5: CR-01 Slice A Schema & Seed Data (FR-23, FR-25, FR-26, FR-27, FR-37, FR-39, FR-40)

-- 1. CMS Banners Table
CREATE TABLE IF NOT EXISTS cms_banners (
    banner_id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(500) NOT NULL,
    badge_text VARCHAR(100),
    image_url VARCHAR(500),
    bg_gradient VARCHAR(100) DEFAULT 'from-[#171A2F] to-[#2B2F52]',
    cta_text VARCHAR(100) DEFAULT 'Rent Now',
    cta_link VARCHAR(255) DEFAULT '/marketplace',
    promo_code VARCHAR(50),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. CMS FAQs Table
CREATE TABLE IF NOT EXISTS cms_faqs (
    faq_id UUID PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'GENERAL',
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. CMS Cities Table
CREATE TABLE IF NOT EXISTS cms_cities (
    city_id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    pincode VARCHAR(10) NOT NULL,
    state VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. CMS Footer Links Table
CREATE TABLE IF NOT EXISTS cms_links (
    link_id UUID PRIMARY KEY,
    section VARCHAR(50) NOT NULL,
    label VARCHAR(100) NOT NULL,
    url VARCHAR(255) NOT NULL,
    display_order INT DEFAULT 0
);

-- 5. Product Suggestions Table (FR-27)
CREATE TABLE IF NOT EXISTS product_suggestions (
    suggestion_id UUID PRIMARY KEY,
    user_id UUID,
    product_name VARCHAR(255) NOT NULL,
    category_hint VARCHAR(100),
    city VARCHAR(100),
    notes TEXT,
    status VARCHAR(50) DEFAULT 'PENDING_REVIEW',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Orders and Order Items Tables (FR-40 & foundation for Slice C Cart)
CREATE TABLE IF NOT EXISTS orders (
    order_id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    order_number VARCHAR(60) NOT NULL UNIQUE,
    total_rent NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    total_deposit NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    total_fee NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    total_tax NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    final_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    payment_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id UUID PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    booking_id UUID REFERENCES bookings(booking_id) ON DELETE SET NULL,
    product_id UUID NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    daily_price NUMERIC(12,2) NOT NULL,
    tenure_days INT NOT NULL,
    rent_amount NUMERIC(12,2) NOT NULL,
    deposit_amount NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 7. Seed CMS Cities (FR-23)
INSERT INTO cms_cities (city_id, name, slug, pincode, state, display_order)
VALUES
('c1000000-0000-0000-0000-000000000001', 'Bengaluru', 'bengaluru', '560038', 'Karnataka', 1),
('c1000000-0000-0000-0000-000000000002', 'Mumbai', 'mumbai', '400001', 'Maharashtra', 2),
('c1000000-0000-0000-0000-000000000003', 'Delhi NCR', 'delhi-ncr', '110001', 'Delhi', 3),
('c1000000-0000-0000-0000-000000000004', 'Hyderabad', 'hyderabad', '500001', 'Telangana', 4),
('c1000000-0000-0000-0000-000000000005', 'Pune', 'pune', '411001', 'Maharashtra', 5),
('c1000000-0000-0000-0000-000000000006', 'Chennai', 'chennai', '600001', 'Tamil Nadu', 6);

-- 8. Seed CMS Promotional Banners (FR-25)
INSERT INTO cms_banners (banner_id, title, subtitle, badge_text, image_url, bg_gradient, cta_text, cta_link, promo_code, display_order)
VALUES
(
    'e1000000-0000-0000-0000-000000000001',
    'Rent Professional Cameras & Lenses',
    'Sony, Canon, and cinema-grade gear from verified local creators. 100% refundable security deposit.',
    'Festive Creator Special',
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80',
    'from-[#171A2F] via-[#242A4E] to-[#171A2F]',
    'Explore Cameras',
    '/marketplace?category=cameras',
    'SHOOT15',
    1
),
(
    'e1000000-0000-0000-0000-000000000002',
    'Home Appliances for Modern Living',
    'Washing machines, refrigerators, microwaves & air purifiers on flexible weekly and monthly tenures.',
    'Zero Deposit on Monthly Tenures',
    'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
    'from-[#0F1D38] via-[#1B3564] to-[#0F1D38]',
    'Rent Appliances',
    '/marketplace?category=appliances',
    'HOMERENT',
    2
),
(
    'e1000000-0000-0000-0000-000000000003',
    'High-End Gaming & VR Experiences',
    'PlayStation 5, Xbox Series X, Meta Quest 3, and racing wheels for unforgettable weekends.',
    'Weekend Gaming Bonanza',
    'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=80',
    'from-[#231535] via-[#462370] to-[#231535]',
    'Rent Consoles',
    '/marketplace?category=electronics',
    'GAMEON',
    3
),
(
    'e1000000-0000-0000-0000-000000000004',
    'Trek & Outdoor Expedition Gear',
    'Waterproof camping tents, 65L rucksacks, sleeping bags, and action cameras ready to roll.',
    'Adventure Ready',
    'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
    'from-[#0E2822] via-[#16483E] to-[#0E2822]',
    'Explore Camping',
    '/marketplace?category=camping',
    'TREK10',
    4
);

-- 9. Seed FAQs (FR-25, FR-37)
INSERT INTO cms_faqs (faq_id, question, answer, category, display_order)
VALUES
(
    'f1000000-0000-0000-0000-000000000001',
    'How is my security deposit refunded?',
    'Security deposits are held safely in Rentora escrow. Once the item is returned and checked out without an owner dispute claim within 48 hours, the deposit is automatically released in full to your original payment method within 3 to 5 business days.',
    'DEPOSIT',
    1
),
(
    'f1000000-0000-0000-0000-000000000002',
    'What happens if equipment is accidentally damaged?',
    'Normal minor cosmetic wear and tear from reasonable usage is fully expected and never deducted from deposits. For accidental damage, owners can submit repair invoices through our dispute window. If you selected Rentora Protect at checkout, your liability is capped as per the plan.',
    'DAMAGE',
    2
),
(
    'f1000000-0000-0000-0000-000000000003',
    'How do pickups and optional delivery work?',
    'By default, Rentora is peer-to-peer: renters pick up and return the item at the verified owner location. However, owners who offer delivery can bring it straight to your doorstep within their defined radius and time slot for a modest delivery fee.',
    'DELIVERY',
    3
),
(
    'f1000000-0000-0000-0000-000000000004',
    'Can I cancel my rental before pickup?',
    'Yes! Cancellations made 48 hours or more before rental start receive a 100% full refund (rental fee + deposit). Cancellations between 24-48 hours receive a 50% rental fee refund and 100% deposit refund. Cancellations under 24 hours forfeit the rental fee while the security deposit remains 100% refunded.',
    'CANCELLATION',
    4
),
(
    'f1000000-0000-0000-0000-000000000005',
    'How can I earn money by listing my equipment?',
    'Click "Lend with Rentora" or "List an Item". Fill in your item details (or let our Gemini AI draft it from bullet points), upload real photos, set your price and security deposit, and start receiving booking requests from verified locals in your city.',
    'OWNER',
    5
);
