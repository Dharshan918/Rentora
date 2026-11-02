export interface CouponResponse {
  couponId: string;
  code: string;
  description?: string;
  discountType: 'PERCENT' | 'FLAT';
  discountValue: number;
  minCartValue: number;
  maxDiscount?: number;
}

export interface CouponApplyResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  newTotal: number;
  message: string;
}

export interface DeliveryOption {
  deliveryOptionId?: string;
  productId: string;
  deliveryAvailable: boolean;
  deliveryFee: number;
  maxRadiusKm: number;
  sameDayCutoffHour: number;
}

export interface WaitlistStatus {
  productId?: string;
  city: string;
  voteCount: number;
  targetGoal: number;
  userJoined: boolean;
}
