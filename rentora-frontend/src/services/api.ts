import { AuthResponse, UserProfile, Address, ApiError } from '../types/auth';
import { 
  Category, 
  ProductSummary, 
  ProductDetail, 
  ProductImage, 
  AvailabilityRange, 
  ProductSearchParams, 
  PagedResult,
  ProductCreateRequest,
  ProductUpdateRequest
} from '../types/product';
import {
  PriceQuote,
  BookingSummary,
  BookingDetail,
  PaymentOrder,
  PaymentConfirmResponse,
  PaymentProvider
} from '../types/booking';
import {
  AiListingDraftRequest,
  AiListingDraftResponse,
  AiChatRequest,
  AiChatResponse,
  PolicyRagRequest,
  PolicyRagResponse,
  AiRecommendationResponse,
  AiFeedbackRequest
} from '../types/ai';
import { CmsHomeResponse, CmsCity } from '../types/cms';
import { LocationResolveResponse } from '../types/location';
import { Order } from '../types/order';
import { 
  Review, 
  ReviewCreateRequest, 
  ProductRatingSummary, 
  Dispute, 
  DisputeCreateRequest, 
  DisputeResolveRequest, 
  NotificationItem, 
  PlatformMetrics 
} from '../types/trust';

const API_BASE = '/api/v1';

class ApiService {
  private accessToken: string | null = null;
  private refreshTokenValue: string | null = null;

  constructor() {
    this.accessToken = localStorage.getItem('rentora_access_token');
    this.refreshTokenValue = localStorage.getItem('rentora_refresh_token');
  }

  setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshTokenValue = refreshToken;
    localStorage.setItem('rentora_access_token', accessToken);
    localStorage.setItem('rentora_refresh_token', refreshToken);
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshTokenValue = null;
    localStorage.removeItem('rentora_access_token');
    localStorage.removeItem('rentora_refresh_token');
  }

  getAccessToken() {
    return this.accessToken;
  }

  getRefreshToken() {
    return this.refreshTokenValue;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const headers = new Headers(options.headers || {});

    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    if (this.accessToken) {
      headers.set('Authorization', `Bearer ${this.accessToken}`);
    }

    let response = await fetch(url, {
      ...options,
      headers,
    });

    // Handle token expiration & automatic refresh
    if (response.status === 401 && this.refreshTokenValue && !endpoint.includes('/auth/')) {
      const refreshed = await this.tryRefreshToken();
      if (refreshed) {
        headers.set('Authorization', `Bearer ${this.accessToken}`);
        response = await fetch(url, {
          ...options,
          headers,
        });
      }
    }

    if (!response.ok) {
      let errorData: ApiError;
      try {
        errorData = await response.json();
      } catch {
        errorData = {
          code: `HTTP_${response.status}`,
          message: response.statusText || 'An error occurred during the request',
        };
      }
      throw errorData;
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  private async tryRefreshToken(): Promise<boolean> {
    if (!this.refreshTokenValue) return false;
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshTokenValue }),
      });

      if (response.ok) {
        const data: AuthResponse = await response.json();
        this.setTokens(data.accessToken, data.refreshToken);
        return true;
      } else {
        this.clearTokens();
        return false;
      }
    } catch {
      this.clearTokens();
      return false;
    }
  }

  // Auth Endpoints
  async register(data: { name: string; email: string; password: string; phone?: string; role?: string }): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async logout(): Promise<void> {
    this.clearTokens();
  }

  // User Endpoints
  async getProfile(): Promise<UserProfile> {
    return this.request<UserProfile>('/users/me');
  }

  async updateProfile(data: { name: string; phone?: string }): Promise<UserProfile> {
    return this.request<UserProfile>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async addAddress(data: Omit<Address, 'addressId'>): Promise<Address> {
    return this.request<Address>('/users/me/addresses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAddresses(): Promise<Address[]> {
    return this.request<Address[]>('/users/me/addresses');
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>('/categories');
  }

  async getFlatCategories(): Promise<Category[]> {
    return this.request<Category[]>('/categories/flat');
  }

  async createCategory(data: { name: string; slug: string; parentId?: string; description?: string; icon?: string }): Promise<Category> {
    return this.request<Category>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Products
  async searchProducts(params: ProductSearchParams = {}): Promise<PagedResult<ProductSummary>> {
    const query = new URLSearchParams();
    if (params.q) query.set('q', params.q);
    if (params.category) query.set('category', params.category);
    if (params.minPrice !== undefined) query.set('minPrice', params.minPrice.toString());
    if (params.maxPrice !== undefined) query.set('maxPrice', params.maxPrice.toString());
    if (params.condition) query.set('condition', params.condition);
    if (params.city) query.set('city', params.city);
    if (params.area) query.set('area', params.area);
    if (params.lat !== undefined) query.set('lat', params.lat.toString());
    if (params.lng !== undefined) query.set('lng', params.lng.toString());
    if (params.radiusKm !== undefined) query.set('radiusKm', params.radiusKm.toString());
    if (params.startDate) query.set('startDate', params.startDate);
    if (params.endDate) query.set('endDate', params.endDate);
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.page !== undefined) query.set('page', params.page.toString());
    if (params.size !== undefined) query.set('size', params.size.toString());

    return this.request<PagedResult<ProductSummary>>(`/products?${query.toString()}`);
  }

  async getProducts(params: ProductSearchParams = {}): Promise<PagedResult<ProductSummary>> {
    return this.searchProducts(params);
  }

  async getProduct(productId: string): Promise<ProductDetail> {
    return this.request<ProductDetail>(`/products/${productId}`);
  }

  async createDraft(data: ProductCreateRequest): Promise<ProductDetail> {
    return this.request<ProductDetail>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(productId: string, data: ProductUpdateRequest): Promise<ProductDetail> {
    return this.request<ProductDetail>(`/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async submitListing(productId: string): Promise<ProductDetail> {
    return this.request<ProductDetail>(`/products/${productId}/submit`, {
      method: 'POST',
    });
  }

  async pauseListing(productId: string): Promise<ProductDetail> {
    return this.request<ProductDetail>(`/products/${productId}/pause`, {
      method: 'POST',
    });
  }

  async resumeListing(productId: string): Promise<ProductDetail> {
    return this.request<ProductDetail>(`/products/${productId}/resume`, {
      method: 'POST',
    });
  }

  async uploadImage(productId: string, file: File): Promise<ProductImage> {
    const formData = new FormData();
    formData.append('file', file);
    return this.request<ProductImage>(`/products/${productId}/images`, {
      method: 'POST',
      body: formData,
    });
  }

  async deleteImage(productId: string, imageId: string): Promise<void> {
    return this.request<void>(`/products/${productId}/images/${imageId}`, {
      method: 'DELETE',
    });
  }

  async reorderImages(productId: string, imageIds: string[]): Promise<void> {
    return this.request<void>(`/products/${productId}/images/order`, {
      method: 'PUT',
      body: JSON.stringify(imageIds),
    });
  }

  async getAvailability(productId: string, from?: string, to?: string): Promise<AvailabilityRange[]> {
    const query = new URLSearchParams();
    if (from) query.set('from', from);
    if (to) query.set('to', to);
    return this.request<AvailabilityRange[]>(`/products/${productId}/availability?${query.toString()}`);
  }

  async setAvailability(productId: string, ranges: AvailabilityRange[]): Promise<AvailabilityRange[]> {
    return this.request<AvailabilityRange[]>(`/products/${productId}/availability`, {
      method: 'PUT',
      body: JSON.stringify(ranges),
    });
  }

  async getOwnerProducts(): Promise<ProductSummary[]> {
    return this.request<ProductSummary[]>('/owner/products');
  }

  async getAdminPendingProducts(page = 0, size = 12): Promise<PagedResult<ProductSummary>> {
    return this.request<PagedResult<ProductSummary>>(`/admin/products?page=${page}&size=${size}`);
  }

  async approveProduct(productId: string): Promise<ProductDetail> {
    return this.request<ProductDetail>(`/admin/products/${productId}/approve`, {
      method: 'POST',
    });
  }

  async rejectProduct(productId: string, reason: string): Promise<ProductDetail> {
    return this.request<ProductDetail>(`/admin/products/${productId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // Bookings
  async getQuote(productId: string, startDate: string, endDate: string, variantId?: string, damageProtection?: boolean): Promise<PriceQuote> {
    return this.request<PriceQuote>('/bookings/quote', {
      method: 'POST',
      body: JSON.stringify({ productId, startDate, endDate, variantId, damageProtection }),
    });
  }

  async createBooking(productId: string, startDate: string, endDate: string): Promise<BookingDetail> {
    return this.request<BookingDetail>('/bookings', {
      method: 'POST',
      body: JSON.stringify({ productId, startDate, endDate }),
    });
  }

  async getMyBookings(): Promise<BookingSummary[]> {
    return this.request<BookingSummary[]>('/bookings/my');
  }

  async getBookingDetail(bookingId: string): Promise<BookingDetail> {
    return this.request<BookingDetail>(`/bookings/${bookingId}`);
  }

  async cancelBooking(bookingId: string, reason: string): Promise<BookingDetail> {
    return this.request<BookingDetail>(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async handoverBooking(bookingId: string): Promise<BookingDetail> {
    return this.request<BookingDetail>(`/bookings/${bookingId}/handover`, {
      method: 'POST',
    });
  }

  async returnBooking(bookingId: string): Promise<BookingDetail> {
    return this.request<BookingDetail>(`/bookings/${bookingId}/return`, {
      method: 'POST',
    });
  }

  // Owner Bookings
  async getOwnerBookings(): Promise<BookingSummary[]> {
    return this.request<BookingSummary[]>('/owner/bookings');
  }

  async approveOwnerBooking(bookingId: string): Promise<BookingDetail> {
    return this.request<BookingDetail>(`/owner/bookings/${bookingId}/approve`, {
      method: 'POST',
    });
  }

  async rejectOwnerBooking(bookingId: string, reason: string): Promise<BookingDetail> {
    return this.request<BookingDetail>(`/owner/bookings/${bookingId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // Payments
  async createPaymentOrder(bookingId: string, provider: PaymentProvider = 'RAZORPAY'): Promise<PaymentOrder> {
    return this.request<PaymentOrder>('/payments/orders', {
      method: 'POST',
      body: JSON.stringify({ bookingId, provider }),
    });
  }

  async confirmPayment(
    bookingId: string,
    providerOrderId: string,
    providerPaymentId: string,
    signature: string
  ): Promise<PaymentConfirmResponse> {
    return this.request<PaymentConfirmResponse>('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({ bookingId, providerOrderId, providerPaymentId, signature }),
    });
  }

  // AI & Gemini Services (Phase 4)
  async generateListingDraft(data: AiListingDraftRequest): Promise<AiListingDraftResponse> {
    return this.request<AiListingDraftResponse>('/ai/listing-draft', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async sendAiChat(data: AiChatRequest): Promise<AiChatResponse> {
    return this.request<AiChatResponse>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async sendAiFeedback(data: AiFeedbackRequest): Promise<{ feedbackId: string; status: string }> {
    return this.request<{ feedbackId: string; status: string }>('/ai/feedback', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async streamAiChat(
    data: AiChatRequest,
    onToken: (token: string) => void,
    onDone: (metadata: { messageId?: string; grounded?: boolean; products?: any[] }) => void,
    onError: (err: any) => void
  ): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/ai/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.accessToken ? { Authorization: `Bearer ${this.accessToken}` } : {}),
        },
        body: JSON.stringify(data),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Streaming failed with status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        let currentEvent = 'message';
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('event:')) {
            currentEvent = trimmed.replace('event:', '').trim();
          } else if (trimmed.startsWith('data:')) {
            const rawData = trimmed.replace('data:', '').trim();
            if (rawData === '[DONE]') {
              continue;
            }
            try {
              const parsed = JSON.parse(rawData);
              if (currentEvent === 'token' || parsed.text || parsed.token) {
                onToken(parsed.text || parsed.token || '');
              } else if (currentEvent === 'done' || parsed.done) {
                onDone({
                  messageId: parsed.message_id || parsed.messageId,
                  grounded: parsed.grounded !== false,
                  products: parsed.products || [],
                });
              }
            } catch {
              // Ignore partial or non-json line
            }
          }
        }
      }
    } catch (err) {
      onError(err);
    }
  }

  async queryPolicyHelp(data: PolicyRagRequest): Promise<PolicyRagResponse> {
    return this.request<PolicyRagResponse>('/ai/policy-help', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // AI Agent & Human-in-the-Loop Proposals (Slice 4)
  async runAiAgent(data: { goal: string; user_id?: string; context?: Record<string, any> }): Promise<any> {
    return this.request<any>('/ai/agent/run', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async saveAiProposal(proposal: any): Promise<any> {
    return this.request<any>('/ai/proposals', {
      method: 'POST',
      body: JSON.stringify(proposal),
    });
  }

  async getAiProposal(proposalId: string): Promise<any> {
    return this.request<any>(`/ai/proposals/${proposalId}`);
  }

  async confirmAiProposal(proposalId: string): Promise<any> {
    return this.request<any>(`/ai/proposals/${proposalId}/confirm`, {
      method: 'POST',
    });
  }

  async rejectAiProposal(proposalId: string): Promise<any> {
    return this.request<any>(`/ai/proposals/${proposalId}/reject`, {
      method: 'POST',
    });
  }

  // Listing Intelligence & Pricing (Slice 5, FR-18, FR-19, FR-21, FR-23)
  async suggestPricing(data: { categorySlug?: string; condition?: string; replacementValue?: number; city?: string }): Promise<any> {
    return this.request<any>('/ai/pricing/suggest', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async calculateQualityScore(data: { title: string; description: string; dailyPrice: number; deposit: number; rentalTerms?: string; imagesCount?: number }): Promise<any> {
    return this.request<any>('/ai/listing/quality-score', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async checkPolicyConflict(data: { title: string; content: string }): Promise<any> {
    return this.request<any>('/ai/admin/policy/conflict-check', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Multimodal Vision Search & Inspection (Slice 6, FR-15, FR-25, FR-26)
  async searchByVision(data: { imageUrl?: string; filename?: string; city?: string }): Promise<any> {
    return this.request<any>('/ai/vision/search', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async inspectCondition(data: { preImageUrl?: string; postImageUrl?: string; damageDescriptionHint?: string; categorySlug?: string }): Promise<any> {
    return this.request<any>('/ai/vision/inspect-condition', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Trust, Safety & Fraud Defenses (Slice 7, FR-28, FR-29, FR-30)
  async evaluateRisk(data: { userId?: string; accountAgeDays?: number; isKycVerified?: boolean; recentBookingCount1h?: number; cartReplacementValue?: number; ipCountry?: string; userCountry?: string }): Promise<any> {
    return this.request<any>('/ai/safety/evaluate-risk', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async generateDisputeProposal(data: { bookingId: string; disputeReason: string; claimAmount: number; securityDeposit: number; rentalTotal?: number; dailyRate?: number; daysLate?: number; inspectionDamageScore?: number; evidenceNotes?: string }): Promise<any> {
    return this.request<any>('/ai/safety/dispute-proposal', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAiRecommendations(category?: string, city?: string): Promise<AiRecommendationResponse> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (city) params.append('city', city);
    const qs = params.toString();
    return this.request<AiRecommendationResponse>(`/ai/recommendations${qs ? `?${qs}` : ''}`);
  }

  // CMS & Location (Slice A)
  async getHomeCms(): Promise<CmsHomeResponse> {
    return this.request<CmsHomeResponse>('/cms/home');
  }

  async getCities(): Promise<CmsCity[]> {
    return this.request<CmsCity[]>('/cms/cities');
  }

  async resolveLocation(pincode?: string, lat?: number, lng?: number): Promise<LocationResolveResponse> {
    const params = new URLSearchParams();
    if (pincode) params.append('pincode', pincode);
    if (lat != null) params.append('lat', lat.toString());
    if (lng != null) params.append('lng', lng.toString());
    const qs = params.toString();
    return this.request<LocationResolveResponse>(`/locations/resolve${qs ? `?${qs}` : ''}`);
  }

  // Search Typeahead & Suggestions (FR-27)
  async getSearchSuggestions(q: string): Promise<{ keywordSuggestions: string[]; matchedCategories: any[]; matchedProducts: any[] }> {
    return this.request<{ keywordSuggestions: string[]; matchedCategories: any[]; matchedProducts: any[] }>(`/search/suggest?q=${encodeURIComponent(q)}`);
  }

  async getPopularSearches(): Promise<string[]> {
    return this.request<string[]>('/search/popular');
  }

  async submitProductSuggestion(data: { productName: string; categoryHint?: string; city?: string; notes?: string }): Promise<any> {
    return this.request<any>('/search/suggestions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Orders / My Rentals (FR-40)
  async getOrders(status?: string): Promise<Order[]> {
    const qs = status && status !== 'ALL' ? `?status=${status}` : '';
    return this.request<Order[]>(`/orders${qs}`);
  }

  async getOrder(id: string): Promise<Order> {
    return this.request<Order>(`/orders/${id}`);
  }

  // Mobile OTP & Google Auth (FR-24)
  async sendOtp(phone: string, purpose = 'LOGIN'): Promise<{ phone: string; cooldownSeconds: number; expiresAt: string; message: string; devOtp?: string }> {
    return this.request<{ phone: string; cooldownSeconds: number; expiresAt: string; message: string; devOtp?: string }>('/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ phone, purpose }),
    });
  }

  async verifyOtp(data: { phone: string; otp: string; fullName?: string; acceptTerms?: boolean }): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async googleAuth(data: { credential: string; email?: string; name?: string }): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/oauth/google', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  // Wishlist (FR-28)
  async getWishlist(): Promise<ProductSummary[]> {
    return this.request<ProductSummary[]>('/wishlist');
  }

  async getWishlistIds(): Promise<string[]> {
    return this.request<string[]>('/wishlist/ids');
  }

  async addToWishlist(productId: string): Promise<boolean> {
    const res = await this.request<{ added: boolean }>(`/wishlist/${productId}`, { method: 'POST' });
    return res.added;
  }

  async removeFromWishlist(productId: string): Promise<boolean> {
    const res = await this.request<{ removed: boolean }>(`/wishlist/${productId}`, { method: 'DELETE' });
    return res.removed;
  }

  // Social Proof (FR-28)
  async getSocialProof(productId: string): Promise<{
    productId: string;
    rentedTimesThisMonth: number;
    isTrending: boolean;
    condition: string;
    verifiedOwner: boolean;
    isNew: boolean;
  }> {
    return this.request<{
      productId: string;
      rentedTimesThisMonth: number;
      isTrending: boolean;
      condition: string;
      verifiedOwner: boolean;
      isNew: boolean;
    }>(`/products/${productId}/social-proof`);
  }

  // Variants & Pricing Tiers (FR-30)
  async getProductVariants(productId: string): Promise<any[]> {
    return this.request<any[]>(`/products/${productId}/variants`);
  }

  async getProductPricingTiers(productId: string): Promise<any[]> {
    return this.request<any[]>(`/products/${productId}/tiers`);
  }

  // Cart & Multi-Item Checkout (FR-31)
  async getCart(): Promise<any> {
    return this.request<any>('/cart');
  }

  async addToCart(data: { productId: string; variantId?: string; startDate: string; endDate: string; damageProtection?: boolean }): Promise<any> {
    return this.request<any>('/cart/items', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCartItem(cartItemId: string, data: { startDate?: string; endDate?: string; damageProtection?: boolean; variantId?: string }): Promise<any> {
    return this.request<any>(`/cart/items/${cartItemId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async removeCartItem(cartItemId: string): Promise<void> {
    return this.request<void>(`/cart/items/${cartItemId}`, {
      method: 'DELETE',
    });
  }

  async clearCart(): Promise<void> {
    return this.request<void>('/cart', {
      method: 'DELETE',
    });
  }

  // KYC Verification (FR-32)
  async getKycStatus(): Promise<any> {
    return this.request<any>('/kyc/status');
  }

  async submitKyc(data: { documentType: string; documentNumber: string; frontImageUrl: string; backImageUrl?: string; selfieImageUrl?: string }): Promise<any> {
    return this.request<any>('/kyc/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Slice D: Coupons & Promo Codes (FR-32)
  async getCoupons(): Promise<any[]> {
    return this.request<any[]>('/coupons');
  }

  async validateCoupon(code: string, cartAmount: number): Promise<any> {
    return this.request<any>('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, cartAmount }),
    });
  }

  // Slice D: Delivery Options (FR-33)
  async getProductDeliveryOptions(productId: string): Promise<any> {
    return this.request<any>(`/products/${productId}/delivery-options`);
  }

  // Slice D: Waitlist & Vote to Launch (FR-36)
  async joinWaitlist(data: { productId?: string; categorySlug?: string; city: string; email?: string; phone?: string }): Promise<any> {
    return this.request<any>('/waitlist', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getWaitlistStatus(productId?: string, city?: string): Promise<any> {
    const query = new URLSearchParams();
    if (productId) query.set('productId', productId);
    if (city) query.set('city', city);
    return this.request<any>(`/waitlist/status?${query.toString()}`);
  }

  // Phase 6: Reviews & Ratings (FR-13, UC-12)
  async submitReview(data: ReviewCreateRequest): Promise<Review> {
    return this.request<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getProductReviews(productId: string): Promise<Review[]> {
    return this.request<Review[]>(`/reviews/products/${productId}`);
  }

  async getProductReviewSummary(productId: string): Promise<ProductRatingSummary> {
    return this.request<ProductRatingSummary>(`/reviews/products/${productId}/summary`);
  }

  async getUserReviews(userId: string): Promise<Review[]> {
    return this.request<Review[]>(`/reviews/users/${userId}`);
  }

  // Phase 6: Disputes (FR-14, UC-13)
  async openDispute(data: DisputeCreateRequest): Promise<Dispute> {
    return this.request<Dispute>('/disputes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMyDisputes(): Promise<Dispute[]> {
    return this.request<Dispute[]>('/disputes/me');
  }

  async getDispute(id: string): Promise<Dispute> {
    return this.request<Dispute>(`/disputes/${id}`);
  }

  async getAdminDisputes(status?: string): Promise<Dispute[]> {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return this.request<Dispute[]>(`/admin/disputes${qs}`);
  }

  async resolveDispute(id: string, data: DisputeResolveRequest): Promise<Dispute> {
    return this.request<Dispute>(`/admin/disputes/${id}/resolve`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Phase 6: Notifications Center (FR-15, UC-10)
  async getNotifications(): Promise<NotificationItem[]> {
    return this.request<NotificationItem[]>('/notifications');
  }

  async getUnreadNotificationCount(): Promise<{ unreadCount: number }> {
    return this.request<{ unreadCount: number }>('/notifications/unread-count');
  }

  async markNotificationAsRead(id: string): Promise<NotificationItem> {
    return this.request<NotificationItem>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsAsRead(): Promise<{ updatedCount: number }> {
    return this.request<{ updatedCount: number }>('/notifications/read-all', {
      method: 'POST',
    });
  }

  // Phase 6: Admin Dashboard Metrics (FR-21)
  async getAdminMetrics(): Promise<PlatformMetrics> {
    return this.request<PlatformMetrics>('/admin/metrics');
  }
}

export const api = new ApiService();
