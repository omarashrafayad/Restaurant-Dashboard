export interface ReportTotals {
  ordersCount: number;
  salesOrders: number;
  deliveredOrders: number;
  activeOrders: number;
  pendingOrders: number;
  rejectedOrders: number;
  cancelledOrders: number;
  grossSales: number;
  deliveredSales: number;
  collectedCash: number;
  itemsSales: number;
  deliveryFees: number;
  couponDiscounts: number;
  promotionDiscounts: number;
  taxes: number;
  lostSales: number;
  averageOrderValue: number;
  avgAcceptMinutes: number | null;
  avgDeliveryMinutes: number | null;
  rating: {
    average: number | null;
    count: number;
  };
}

export interface DailyReportResponse extends ReportTotals {
  date: string;
  timezone: string;
  topItems: Array<{
    productId: string;
    title: string;
    titleAr?: string;
    quantity: number;
    revenue: number;
  }>;
  byZone: Array<{
    zone: string;
    orders: number;
    revenue: number;
    deliveryFees: number;
  }>;
  byHour: Array<{
    hour: number;
    orders: number;
    revenue: number;
  }>;
  rejectionReasons: Array<{
    reason: string;
    count: number;
  }>;
}

export interface RangeReportResponse extends ReportTotals {
  from: string;
  to: string;
  timezone: string;
  topItems: DailyReportResponse["topItems"];
  days: Array<{
    date: string;
    orders: number;
    revenue: number;
    rejected: number;
    cancelled: number;
  }>;
}

export interface ReportsSummaryResponse {
  today: DailyReportResponse;
  lifetime: ReportTotals;
}

export interface ActiveOrderSummary {
  _id: string;
  orderNumber?: number;
  customer?: { name?: string; phone?: string };
  totalOrderPrice: number;
  status: string;
  paymentMethodType: string;
  createdAt: string;
  remainingMinutes?: number | null;
  cartItemsCount?: number;
}
