export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "on_the_way"
  | "delivered"
  | "rejected"
  | "cancelled";

export interface OrderItem {
  _id?: string;
  product: string | { _id: string; nameEn?: string; title?: string; imageCover?: string; price: number };
  title?: string;
  titleAr?: string;
  name?: string;
  nameAr?: string;
  imageCover?: string;
  quantity: number;
  price: number;
  basePrice?: number;
  lineTotal?: number;
  notes?: string;
  color?: string;
}

export interface ShippingAddress {
  city?: string;
  cityAr?: string;
  details?: string;
  building?: string;
  floor?: string;
  apartment?: string;
  landmark?: string;
  phone?: string;
  locationUrl?: string;
}

export interface StatusChange {
  status: OrderStatus;
  at: string;
  actor?: "customer" | "restaurant" | "system";
  note?: string;
}

export interface ApiOrder {
  _id: string;
  orderNumber?: number;
  user: string | { _id: string; name: string; email: string; phone?: string };
  customer?: { name?: string; phone?: string; email?: string };
  cartItems: OrderItem[];
  subtotal: number;
  couponCode?: string;
  couponDiscount: number;
  itemsDiscount?: number;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  deliveryZone?: { _id: string; name: string; nameAr?: string };
  shippingAddress?: ShippingAddress;
  paymentMethodType: "cash" | "card" | string;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  status: OrderStatus;
  statusHistory?: StatusChange[];
  notes?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  estimatedDeliveryMinutes?: number;
  estimatedDeliveryTime?: string;
  remainingMinutes?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  scope?: "active" | "history";
  date?: string;
  keyword?: string;
  sort?: string;
}
