import { ProductSummary } from './product';

export interface ProductVariant {
  variantId: string;
  productId: string;
  variantName: string;
  dailyPrice: number;
  deposit: number;
  description?: string;
  displayOrder: number;
}

export interface ProductPricingTier {
  tierId: string;
  productId: string;
  minDays: number;
  discountPercentage: number;
  tierLabel: string;
}

export interface CartItemQuote {
  productId: string;
  startDate: string;
  endDate: string;
  rentalDays: number;
  dailyPrice: number;
  rentalAmount: number;
  deposit: number;
  platformFee: number;
  tax: number;
  total: number;
  currency: string;
  originalRentalAmount: number;
  discountAmount: number;
  damageProtectionFee: number;
  appliedTier?: string;
}

export interface CartItem {
  cartItemId: string;
  product: ProductSummary;
  variant?: ProductVariant;
  startDate: string;
  endDate: string;
  rentalDays: number;
  damageProtection: boolean;
  quote: CartItemQuote;
}

export interface CartResponse {
  items: CartItem[];
  totalRent: number;
  totalDeposit: number;
  totalPlatformFee: number;
  totalTax: number;
  totalDamageProtection: number;
  totalPayableNow: number;
  totalFinal: number;
  currency: string;
}
