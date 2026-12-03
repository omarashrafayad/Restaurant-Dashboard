import clientAxios from "@/lib/axios/clientAxios";
import {
  ReportsSummaryResponse,
  DailyReportResponse,
  ActiveOrderSummary,
  ReportTotals,
} from "../types/overview.types";

const emptyTotals: ReportTotals = {
  ordersCount: 0,
  salesOrders: 0,
  deliveredOrders: 0,
  activeOrders: 0,
  pendingOrders: 0,
  rejectedOrders: 0,
  cancelledOrders: 0,
  grossSales: 0,
  deliveredSales: 0,
  collectedCash: 0,
  itemsSales: 0,
  deliveryFees: 0,
  couponDiscounts: 0,
  promotionDiscounts: 0,
  taxes: 0,
  lostSales: 0,
  averageOrderValue: 0,
  avgAcceptMinutes: null,
  avgDeliveryMinutes: null,
  rating: { average: null, count: 0 },
};

export const getReportsSummary = async (): Promise<ReportsSummaryResponse> => {
  try {
    const res = await clientAxios.get("/reports/summary");
    return res.data?.data || res.data;
  } catch {
    return {
      today: {
        ...emptyTotals,
        date: new Date().toISOString().slice(0, 10),
        timezone: "Africa/Cairo",
        topItems: [],
        byZone: [],
        byHour: [],
        rejectionReasons: [],
      },
      lifetime: { ...emptyTotals },
    };
  }
};

export const getDailyReport = async (date?: string): Promise<DailyReportResponse | null> => {
  try {
    const res = await clientAxios.get("/reports/daily", {
      params: date ? { date } : undefined,
    });
    return res.data?.data || res.data;
  } catch {
    return null;
  }
};

export const getActiveOrders = async (): Promise<ActiveOrderSummary[]> => {
  try {
    const res = await clientAxios.get("/order", {
      params: { scope: "active", limit: 10 },
    });
    const items = res.data?.data || (Array.isArray(res.data) ? res.data : []);
    return items.map((o: any) => ({
      _id: o._id,
      orderNumber: o.orderNumber,
      customer: o.customer,
      totalOrderPrice: o.totalOrderPrice,
      status: o.status,
      paymentMethodType: o.paymentMethodType,
      createdAt: o.createdAt,
      remainingMinutes: o.remainingMinutes,
      cartItemsCount: o.cartItems?.length || 0,
    }));
  } catch {
    return [];
  }
};
