export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "on_the_way"
  | "delivered"
  | "rejected"
  | "cancelled";

export interface OrderItemAddon {
  addon: string | { _id: string; nameEn?: string; nameAr?: string; price?: number };
  nameEn?: string;
  nameAr?: string;
  quantity: number;
  price: number;
  total?: number;
}

export interface OrderItem {
  _id?: string;
  product: string | { _id: string; nameEn?: string; title?: string; imageCover?: string; price: number };
  title?: string;
  titleAr?: string;
  name?: string;
  nameAr?: string;
  imageCover?: string;
  quantity: number;
  addons?: OrderItemAddon[];
  addonsTotal?: number;
  price: number;
  basePrice?: number;
  lineTotal?: number;
  notes?: string;
  color?: string;
}

export interface ShippingAddress {
  zone?: string;
  alias?: string;
  city?: string;
  cityAr?: string;
  details?: string;
  building?: string;
  floor?: string;
  apartment?: string;
  landmark?: string;
  phone?: string;
  postalCode?: string;
  coordinates?: { lat: number; lng: number };
  locationUrl?: string;
}

export interface StatusChange {
  status: OrderStatus;
  at: string;
  by?: string;
  actor?: "customer" | "restaurant" | "delivery" | "system";
  note?: string;
}

export interface OrderDeliveryDriver {
  _id: string;
  name: string;
  phone?: string;
}

export interface OrderRestaurantContact {
  nameEn?: string;
  nameAr?: string;
  phone?: string;
  secondaryPhone?: string;
  whatsapp?: string;
}

export interface ApiOrder {
  _id: string;
  orderNumber?: number;
  user: string | { _id: string; name: string; email: string; phone?: string };
  delivery?: OrderDeliveryDriver | string;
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
  cancelledBy?: "customer" | "restaurant";
  estimatedDeliveryMinutes?: number;
  estimatedDeliveryTime?: string;
  remainingMinutes?: number | null;
  restaurant?: OrderRestaurantContact;
  review?: {
    ratings: number;
    comment?: string;
    createdAt?: string;
  };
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

export function getOrderMapUrl(address?: ShippingAddress): string | undefined {
  if (!address) return undefined;
  if (address.locationUrl) return address.locationUrl;
  if (
    address.coordinates &&
    typeof address.coordinates.lat === "number" &&
    typeof address.coordinates.lng === "number"
  ) {
    return `https://www.google.com/maps?q=${address.coordinates.lat},${address.coordinates.lng}`;
  }
  return undefined;
}
