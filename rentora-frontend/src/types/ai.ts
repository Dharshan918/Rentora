import { ProductSummary } from './product';

export interface AiListingDraftRequest {
  notes: string;
  categoryHint?: string;
  images?: string[];
}

export interface PriceGuidance {
  low: number;
  recommended: number;
  high: number;
  deposit: number;
  rationale?: string;
}

export interface QualityChecklistItem {
  item: string;
  passed: boolean;
  tip: string;
}

export interface ExtractedAttributes {
  brand?: string;
  condition: string;
  accessories_included: string[];
  specifications: Record<string, string>;
  inclusions_count: number;
}

export interface AiListingDraftResponse {
  title: string;
  description: string;
  suggestedCategorySlug: string;
  suggestedCondition: string;
  suggestedDailyPrice: number;
  suggestedDeposit: number;
  suggestedRentalTerms: string;
  aiConfidence: number;
  provider: string;
  extractedAttributes?: ExtractedAttributes;
  priceGuidance?: PriceGuidance;
  qualityScore?: number;
  qualityGrade?: string;
  qualityChecklist?: QualityChecklistItem[];
}

export interface ProposalPayload {
  product_id?: string;
  product_title?: string;
  start_date?: string;
  end_date?: string;
  daily_rate?: number;
  total_days?: number;
  subtotal?: number;
  coupon_code?: string;
  discount_amount?: number;
  deposit_amount?: number;
  total_amount?: number;
  // Dispute Settlement fields (FR-29, FR-30)
  booking_id?: string;
  dispute_reason?: string;
  claimed_amount?: number;
  proposed_deduction_amount?: number;
  proposed_refund_to_renter?: number;
  proposed_payout_to_owner?: number;
  rationale?: string;
  dispute_category?: string;
  [key: string]: any;
}

export interface AiProposal {
  id: string;
  proposal_type: 'BOOKING' | 'DISPUTE_SETTLEMENT' | 'PRICE_MODIFICATION';
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'EXPIRED';
  payload: ProposalPayload;
  expires_at: string;
  created_at?: string;
}

export interface ConditionInspectionReport {
  assessment: 'MATCH' | 'POSSIBLE_DAMAGE' | 'DAMAGE_DETECTED';
  damage_score: number;
  confidence: number;
  category_slug?: string;
  detected_anomalies?: string[];
  wear_and_tear_notes?: string;
  recommendation: string;
  autonomous_action_permitted: boolean;
  disclaimer: string;
}

export interface AiChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  products?: ProductSummary[];
  citations?: string[];
  proposal?: AiProposal;
  inspection?: ConditionInspectionReport;
  abstain?: boolean;
  grounded?: boolean;
  feedback?: 'up' | 'down';
}

export interface AiFeedbackRequest {
  messageId?: string;
  rating: number; // 1 or -1
  comments?: string;
}

export interface AiChatRequest {
  message: string;
  chatHistory?: { role: string; content: string }[];
  city?: string;
}

export interface AiChatResponse {
  reply: string;
  products: ProductSummary[];
  extractedFilters: Record<string, any>;
  provider: string;
}

export interface PolicyRagRequest {
  question: string;
  categoryHint?: string;
}

export interface PolicyRagResponse {
  answer: string;
  citations: string[];
  abstain: boolean;
  provider: string;
}

export interface AiRecommendationResponse {
  recommendations: ProductSummary[];
  recommendationReason: string;
  provider: string;
}

export interface RiskSignal {
  code: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
}

export interface RiskEvaluationReport {
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  signals: RiskSignal[];
  recommended_action: 'ALLOW' | 'STEP_UP_KYC' | 'MANUAL_REVIEW' | 'BLOCK';
  explanation: string;
  autonomous_action_permitted: boolean;
  disclaimer: string;
}

export interface DisputeProposalRequest {
  booking_id: string;
  dispute_reason: string;
  claim_amount: number;
  security_deposit: number;
  rental_total?: number;
  daily_rate?: number;
  days_late?: number;
  inspection_damage_score?: number;
  evidence_notes?: string;
  user_id?: string;
}
