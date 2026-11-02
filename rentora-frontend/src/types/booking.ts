export type BookingStatus = 
  | 'REQUESTED' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'PAID' 
  | 'ACTIVE' 
  | 'COMPLETED' 
  | 'CANCELLED' 
  | 'DISPUTED';

export type PaymentProvider = 'RAZORPAY' | 'MOCK';

export interface PriceQuote {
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
  originalRentalAmount?: number;
  discountAmount?: number;
  damageProtectionFee?: number;
  appliedTier?: string;
}

export interface BookingEvent {
  eventId: string;
  actorName: string;
  previousStatus: string | null;
  newStatus: string;
  note: string;
  createdAt: string;
}

export interface BookingSummary {
  bookingId: string;
  productId: string;
  productTitle: string;
  productImageUrl?: string;
  renterId: string;
  renterName: string;
  ownerId: string;
  ownerName: string;
  startDate: string;
  endDate: string;
  total: number;
  currency: string;
  status: BookingStatus;
  createdAt: string;
}

export interface BookingDetail {
  bookingId: string;
  productId: string;
  productTitle: string;
  productImageUrl?: string;
  ownerId: string;
  ownerName: string;
  renterId: string;
  renterName: string;
  startDate: string;
  endDate: string;
  rentalAmount: number;
  deposit: number;
  platformFee: number;
  tax: number;
  total: number;
  currency: string;
  status: BookingStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  events: BookingEvent[];
}

export interface PaymentOrder {
  paymentId: string;
  bookingId: string;
  provider: string;
  providerOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  description: string;
}

export interface PaymentConfirmResponse {
  paymentId: string;
  bookingId: string;
  status: string;
  message: string;
}
