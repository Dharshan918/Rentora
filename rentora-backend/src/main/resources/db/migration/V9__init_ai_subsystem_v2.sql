-- V9: AI Subsystem v2 Schema (FR-18, FR-19, FR-20, FR-21, FR-22, Slice 0)

-- 1. AI Conversations Table
CREATE TABLE IF NOT EXISTS ai_conversations (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(user_id),
    session_id VARCHAR(100) NOT NULL,
    title VARCHAR(255),
    status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_conv_session ON ai_conversations(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_conv_user ON ai_conversations(user_id);

-- 2. AI Messages Table (Conversational History & Tool Audit)
CREATE TABLE IF NOT EXISTS ai_messages (
    id UUID PRIMARY KEY,
    conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    tool_calls TEXT,
    tool_results TEXT,
    tokens_used INT DEFAULT 0,
    grounded BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_msg_conv ON ai_messages(conversation_id);

-- 3. AI Action Proposals Table (Zero Autonomous Execution Invariant)
CREATE TABLE IF NOT EXISTS ai_proposals (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id),
    conversation_id UUID REFERENCES ai_conversations(id),
    proposal_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    payload TEXT NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_prop_user ON ai_proposals(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_prop_status ON ai_proposals(status);

-- 4. AI Usage Quotas Table (Per-user & Per-IP tracking)
CREATE TABLE IF NOT EXISTS ai_quotas (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(user_id),
    ip_address VARCHAR(45),
    requests_count INT DEFAULT 0,
    tokens_count INT DEFAULT 0,
    window_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_quotas_user ON ai_quotas(user_id, window_date);
CREATE INDEX IF NOT EXISTS idx_ai_quotas_ip ON ai_quotas(ip_address, window_date);

-- 5. AI Feedback Table (User Feedback & Grounding Signals)
CREATE TABLE IF NOT EXISTS ai_feedback (
    id UUID PRIMARY KEY,
    message_id UUID REFERENCES ai_messages(id),
    user_id UUID REFERENCES users(user_id),
    rating INT NOT NULL,
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. AI Knowledge Chunks Table (Hybrid RAG: Vector + Full-text)
CREATE TABLE IF NOT EXISTS ai_knowledge_chunks (
    chunk_id UUID PRIMARY KEY,
    document_id UUID,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    citation_reference VARCHAR(100) NOT NULL,
    embedding TEXT,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_chunks_cat ON ai_knowledge_chunks(category);

-- Populate knowledge chunks from policy_chunks if table exists
INSERT INTO ai_knowledge_chunks (chunk_id, document_id, title, category, content, citation_reference, display_order)
SELECT chunk_id, document_id, section_title, 'POLICY', chunk_text, citation_reference, display_order 
FROM policy_chunks;
