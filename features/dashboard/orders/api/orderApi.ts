import clientAxios from "@/lib/axios/clientAxios";
import { ApiOrder, OrderQueryParams, OrderStatus } from "../types/order.types";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

const buildOrderQueryParams = (params: OrderQueryParams = {}, includeKeyword = true) => {
  const queryParams: Record<string, any> = {};
  if (params.page !== undefined) queryParams.page = params.page;
  if (params.limit !== undefined) queryParams.limit = params.limit;
  if (params.status && params.status !== "all") queryParams.status = params.status;
  if (params.scope) queryParams.scope = params.scope;
  if (params.date) queryParams.date = params.date;
  if (includeKeyword && params.keyword && params.keyword.trim()) {
    queryParams.keyword = params.keyword.trim();
  }
  if (params.sort) queryParams.sort = params.sort;
  return Object.keys(queryParams).length > 0 ? queryParams : undefined;
};

export const getOrders = async (
  params: OrderQueryParams = {}
): Promise<PaginatedResponse<ApiOrder>> => {
  const res = await clientAxios.get("/order", {
    params: buildOrderQueryParams(params, true),
  });

  return normalizePaginatedResponse<ApiOrder>(res.data, params.page, params.limit);
};

export const getDeliveryOrders = async (
  params: OrderQueryParams = {}
): Promise<PaginatedResponse<ApiOrder>> => {
  const res = await clientAxios.get("/order/delivery", {
    params: buildOrderQueryParams(params, false),
  });

  return normalizePaginatedResponse<ApiOrder>(res.data, params.page, params.limit);
};

export const getOrderById = async (orderId: string): Promise<ApiOrder> => {
  const res = await clientAxios.get(`/order/${orderId}`);
  return res.data?.data || res.data;
};

export const acceptOrder = async (
  orderId: string,
  estimatedDeliveryMinutes?: number
): Promise<ApiOrder> => {
  const res = await clientAxios.patch(`/order/${orderId}/accept`, {
    ...(estimatedDeliveryMinutes !== undefined ? { estimatedDeliveryMinutes } : {}),
  });
  return res.data?.data || res.data;
};

export const rejectOrder = async (orderId: string, reason: string): Promise<ApiOrder> => {
  const res = await clientAxios.patch(`/order/${orderId}/reject`, { reason });
  return res.data?.data || res.data;
};

export interface UpdateOrderStatusPayload {
  status: OrderStatus;
  deliveryId?: string;
  estimatedDeliveryMinutes?: number;
  reason?: string;
  reasonAr?: string;
}

export const updateOrderStatus = async (
  orderId: string,
  payload: UpdateOrderStatusPayload
): Promise<ApiOrder> => {
  const res = await clientAxios.patch(`/order/${orderId}/status`, {
    status: payload.status,
    ...(payload.deliveryId ? { deliveryId: payload.deliveryId } : {}),
    ...(payload.estimatedDeliveryMinutes !== undefined
      ? { estimatedDeliveryMinutes: payload.estimatedDeliveryMinutes }
      : {}),
    ...(payload.reason ? { reason: payload.reason } : {}),
    ...(payload.reasonAr ? { reasonAr: payload.reasonAr } : {}),
  });
  return res.data?.data || res.data;
};

export const markOrderDelivered = async (orderId: string): Promise<ApiOrder> => {
  const res = await clientAxios.patch(`/order/${orderId}/deliver`);
  return res.data?.data || res.data;
};

export const markOrderPaid = async (orderId: string): Promise<ApiOrder> => {
  const res = await clientAxios.patch(`/order/${orderId}/pay`);
  return res.data?.data || res.data;
};

export const deleteOrder = async (orderId: string): Promise<void> => {
  await clientAxios.delete(`/order/${orderId}`);
};
