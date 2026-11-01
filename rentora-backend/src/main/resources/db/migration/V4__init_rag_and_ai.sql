-- V4: Policy Documents and Chunks for Grounded RAG Assistant (FR-18, UC-13, TC-09)

CREATE TABLE IF NOT EXISTS policy_documents (
    document_id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    version VARCHAR(20) NOT NULL DEFAULT '1.0',
    content TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS policy_chunks (
    chunk_id UUID PRIMARY KEY,
    document_id UUID NOT NULL REFERENCES policy_documents(document_id) ON DELETE CASCADE,
    section_title VARCHAR(255) NOT NULL,
    chunk_text TEXT NOT NULL,
    citation_reference VARCHAR(100) NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_policy_docs_category ON policy_documents(category);
CREATE INDEX IF NOT EXISTS idx_policy_chunks_doc_id ON policy_chunks(document_id);

-- Seed Policy 1: Security Deposit & Refund Policy
INSERT INTO policy_documents (document_id, title, category, version, content, is_active)
VALUES (
    'a1000000-0000-0000-0000-000000000001',
    'Rentora Security Deposit and Refund Policy',
    'DEPOSIT',
    '2.1',
    'Comprehensive guidelines on how security deposits are authorized, held, and refunded to renters.',
    TRUE
);

INSERT INTO policy_chunks (chunk_id, document_id, section_title, chunk_text, citation_reference, display_order)
VALUES
(
    'b1000000-0000-0000-0000-000000000001',
    'a1000000-0000-0000-0000-000000000001',
    'Security Deposit Authorization & Hold',
    'The security deposit is authorized or pre-charged at the time of booking confirmation. Funds are safely held in Rentora escrow and are never transferred directly to the owner during the rental period.',
    'Deposit Policy §1.1',
    1
),
(
    'b1000000-0000-0000-0000-000000000002',
    'a1000000-0000-0000-0000-000000000001',
    'Automatic Release Timeline',
    'Upon successful return and completion of check-out inspection without an owner dispute claim within 48 hours, the security deposit is automatically released in full to the original payment source within 3-5 business days.',
    'Deposit Policy §2.4',
    2
),
(
    'b1000000-0000-0000-0000-000000000003',
    'a1000000-0000-0000-0000-000000000001',
    'Deposit Deductions',
    'Deductions from the security deposit can only occur if an owner raises a verified dispute supported by photographic evidence within 48 hours of return. Uncontested or fraudulent deduction claims are strictly forbidden.',
    'Deposit Policy §3.2',
    3
);

-- Seed Policy 2: Damage Inspection & Dispute Resolution Policy (SRS §7)
INSERT INTO policy_documents (document_id, title, category, version, content, is_active)
VALUES (
    'a2000000-0000-0000-0000-000000000002',
    'Damage Inspection and Dispute Resolution Policy',
    'DAMAGE',
    '1.4',
    'Rules governing item condition assessment, check-in/check-out photo verification, normal wear vs damage, and dispute escalation.',
    TRUE
);

INSERT INTO policy_chunks (chunk_id, document_id, section_title, chunk_text, citation_reference, display_order)
VALUES
(
    'b2000000-0000-0000-0000-000000000001',
    'a2000000-0000-0000-0000-000000000002',
    'Check-in and Check-out Photo Mandate',
    'Both owner and renter must document item condition via timestamped photos during check-in and check-out handovers. AI-assisted condition inspection highlights scratches and tears as an advisory aid, but human verification is authoritative.',
    'Damage Policy §1.2',
    1
),
(
    'b2000000-0000-0000-0000-000000000002',
    'a2000000-0000-0000-0000-000000000002',
    'Normal Wear and Tear vs Real Damage',
    'Minor cosmetic wear and tear naturally resulting from reasonable usage (e.g., light sole creasing, standard camera sensor dust, micro-scuffs) cannot be deducted from deposits. Structural breakage, cracks, liquid damage, or missing components are actionable damage.',
    'Damage Policy §2.1',
    2
),
(
    'b2000000-0000-0000-0000-000000000003',
    'a2000000-0000-0000-0000-000000000002',
    'Dispute Escalation Window & Resolution',
    'Owners must raise any damage claim within 48 hours of return. Rentora Trust & Safety arbitrates all disputes by reviewing check-in versus check-out inspection evidence within 72 hours. Deposit deductions are capped at actual repair or replacement invoice costs.',
    'Damage Policy §3.2',
    3
);

-- Seed Policy 3: Cancellation & Late Return Policy
INSERT INTO policy_documents (document_id, title, category, version, content, is_active)
VALUES (
    'a3000000-0000-0000-0000-000000000003',
    'Cancellation and Late Return Policy',
    'CANCELLATION',
    '2.0',
    'Cancellation refund tiers, owner cancellation penalties, and hourly late return fees.',
    TRUE
);

INSERT INTO policy_chunks (chunk_id, document_id, section_title, chunk_text, citation_reference, display_order)
VALUES
(
    'b3000000-0000-0000-0000-000000000001',
    'a3000000-0000-0000-0000-000000000003',
    'Renter Cancellation Tiers',
    'Renters receive a 100% refund (rental fee + deposit) if cancelled more than 48 hours before rental start. If cancelled between 24 and 48 hours, a 50% rental fee refund applies while deposit is 100% returned. If cancelled within 24 hours, rental fee is non-refundable and deposit is 100% returned.',
    'Cancellation Policy §2.1',
    1
),
(
    'b3000000-0000-0000-0000-000000000002',
    'a3000000-0000-0000-0000-000000000003',
    'Late Return Surcharge',
    'Renters who return equipment past the agreed rental end date are charged a pro-rata daily rate plus a 20% late disruption fee per day from the security deposit, unless an extension was requested and accepted by the owner in advance.',
    'Cancellation Policy §4.3',
    2
);
