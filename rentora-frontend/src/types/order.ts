export interface OrderItem {
  orderItemId: string;
  bookingId?: string;
  productId: string;
  productTitle: string;
  primaryImageUrl?: string;
  dailyPrice: number;
  tenureDays: number;
  rentAmount: number;
  depositAmount: number;
}

export type OrderItemDto = OrderItem;

export interface Order {
  orderId: string;
  orderNumber: string;
  totalRent: number;
  totalDeposit: number;
  totalFee: number;
  totalTax: number;
  discountAmount: number;
  finalAmount: number;
  currency: string;
  status: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  paymentStatus: string;
  createdAt: string;
  items: OrderItem[];
}

export type OrderDto = Order;
