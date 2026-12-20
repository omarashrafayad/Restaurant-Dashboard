import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export interface ApiAddon {
  _id: string;
  nameEn: string;
  nameAr?: string;
  price: number;
  isAvailable: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAddonPayload {
  nameEn: string;
  nameAr?: string;
  price: number;
  isAvailable?: boolean;
}

export interface AddonQueryParams {
  page?: number;
  limit?: number;
  keyword?: string;
  available?: boolean;
  sort?: "price" | "-price" | "createdAt" | "-createdAt" | "nameEn" | "-nameEn";
  ignoreLimit?: boolean;
}

export const getAddons = async (
  params: AddonQueryParams = {}
): Promise<PaginatedResponse<ApiAddon>> => {
  const queryParams: Record<string, any> = {};
  if (params.page !== undefined) queryParams.page = params.page;
  if (params.limit !== undefined) queryParams.limit = params.limit;
  if (params.ignoreLimit !== undefined) queryParams.ignoreLimit = params.ignoreLimit;
  if (params.keyword && params.keyword.trim()) queryParams.keyword = params.keyword.trim();
  if (params.available !== undefined) queryParams.available = params.available;
  if (params.sort) queryParams.sort = params.sort;

  const res = await clientAxios.get("/addons/manage", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  });

  return normalizePaginatedResponse<ApiAddon>(res.data, params.page ?? 1, params.limit ?? 50);
};

export const getAddonById = async (id: string): Promise<ApiAddon> => {
  const res = await clientAxios.get(`/addons/${id}`);
  return res.data?.data || res.data;
};

export const createAddon = async (data: CreateAddonPayload): Promise<ApiAddon> => {
  const res = await clientAxios.post("/addons", data);
  return res.data?.data || res.data;
};

export const updateAddon = async (
  id: string,
  data: Partial<CreateAddonPayload>
): Promise<ApiAddon> => {
  const res = await clientAxios.patch(`/addons/${id}`, data);
  return res.data?.data || res.data;
};

export const deleteAddon = async (id: string): Promise<void> => {
  await clientAxios.delete(`/addons/${id}`);
};
