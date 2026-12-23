export interface Review {
  reviewId: string;
  bookingId: string;
  productId: string;
  reviewerId: string;
  reviewerName: string;
  revieweeId: string;
  reviewType: 'RENTER_TO_OWNER' | 'OWNER_TO_RENTER';
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface ReviewCreateRequest {
  bookingId: string;
  rating: number;
  comment?: string;
}

export interface ProductRatingSummary {
  productId: string;
  averageRating: number;
  totalReviews: number;
}

export interface Dispute {
  disputeId: string;
  bookingId: string;
  initiatorId: string;
  initiatorName: string;
  respondentId: string;
  respondentName: string;
  claimAmount: number;
  disputeReason: string;
  disputeCategory: 'DAMAGE' | 'LATE_RETURN' | 'WEAR_AND_TEAR' | 'MISSING_ACCESSORY' | 'OTHER';
  evidenceUrls: string[];
  status: 'OPEN' | 'UNDER_REVIEW' | 'PROPOSED' | 'RESOLVED' | 'DISMISSED';
  deductionAmount?: number;
  refundAmount?: number;
  resolutionNotes?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DisputeCreateRequest {
  bookingId: string;
  claimAmount: number;
  disputeReason: string;
  disputeCategory?: string;
  evidenceUrls?: string[];
}

export interface DisputeResolveRequest {
  action: 'RESOLVE' | 'DISMISS';
  deductionAmount?: number;
  refundAmount?: number;
  resolutionNotes?: string;
}

export interface NotificationItem {
  notificationId: string;
  userId: string;
  title: string;
  message: string;
  type: 'BOOKING_UPDATE' | 'PAYMENT_RECEIVED' | 'DISPUTE_ALERT' | 'REVIEW_REQUEST' | 'SYSTEM';
  targetUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformMetrics {
  totalUsers: number;
  activeListings: number;
  pendingListings: number;
  totalBookings: number;
  activeDisputes: number;
  totalGmv: number;
}
