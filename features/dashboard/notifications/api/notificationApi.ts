import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export interface ApiNotification {
  _id: string;
  title?: string;
  titleEn?: string;
  titleAr?: string;
  body?: string;
  bodyEn?: string;
  bodyAr?: string;
  type?: string;
  isRead?: boolean;
  read?: boolean;
  createdAt?: string;
}

export interface BroadcastPayload {
  titleEn: string;
  titleAr?: string;
  bodyEn: string;
  bodyAr?: string;
}

export const getNotifications = async (
  page = 1,
  limit = 20
): Promise<PaginatedResponse<ApiNotification>> => {
  const res = await clientAxios.get("/notifications", { params: { page, limit } });
  return normalizePaginatedResponse<ApiNotification>(res.data, page, limit);
};

export const markNotificationRead = async (id: string) => {
  const res = await clientAxios.patch(`/notifications/${id}/read`);
  return res.data;
};

export const markAllNotificationsRead = async () => {
  const res = await clientAxios.patch("/notifications/read-all");
  return res.data;
};

export const broadcastNotification = async (data: BroadcastPayload) => {
  const res = await clientAxios.post("/notifications/broadcast", data);
  return res.data?.data || res.data;
};
