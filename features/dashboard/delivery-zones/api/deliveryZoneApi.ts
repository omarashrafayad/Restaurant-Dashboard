import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export interface ApiDeliveryZone {
  _id: string;
  nameEn: string;
  nameAr?: string;
  name?: string;
  deliveryFee: number;
  estimatedDeliveryMinutes?: number;
  minOrderAmount?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateDeliveryZonePayload {
  nameEn: string;
  nameAr?: string;
  deliveryFee: number;
  estimatedDeliveryMinutes?: number;
  minOrderAmount?: number;
  isActive?: boolean;
}

export interface LocationCheckResult {
  inDeliveryZone: boolean;
  message?: string;
  area?: { key: string; nameEn: string; nameAr: string };
  zone?: {
    _id: string;
    nameEn: string;
    nameAr?: string;
    deliveryFee: number;
    minOrderAmount?: number;
    estimatedDeliveryMinutes?: number;
  } | null;
  allowedAreas?: Array<{ nameEn: string; nameAr: string }>;
}

export const getDeliveryZones = async (
  page = 1,
  limit = 100
): Promise<PaginatedResponse<ApiDeliveryZone>> => {
  const res = await clientAxios.get("/delivery-zones", { params: { page, limit } });
  return normalizePaginatedResponse<ApiDeliveryZone>(res.data, page, limit);
};

export const checkDeliveryLocation = async (
  lat: number,
  lng: number
): Promise<LocationCheckResult> => {
  const res = await clientAxios.get("/delivery-zones/check-location", {
    params: { lat, lng },
  });
  return res.data?.data || res.data;
};

export const createDeliveryZone = async (
  data: CreateDeliveryZonePayload
): Promise<ApiDeliveryZone> => {
  const res = await clientAxios.post("/delivery-zones", data);
  return res.data?.data || res.data;
};

export const updateDeliveryZone = async (
  id: string,
  data: Partial<CreateDeliveryZonePayload>
): Promise<ApiDeliveryZone> => {
  const res = await clientAxios.patch(`/delivery-zones/${id}`, data);
  return res.data?.data || res.data;
};

export const deleteDeliveryZone = async (id: string): Promise<void> => {
  await clientAxios.delete(`/delivery-zones/${id}`);
};
