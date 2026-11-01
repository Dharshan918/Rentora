import { ProductSummary } from './product';

export interface AiListingDraftRequest {
  notes: string;
  categoryHint?: string;
  images?: string[];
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
}

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
  products?: ProductSummary[];
  citations?: string[];
  abstain?: boolean;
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
