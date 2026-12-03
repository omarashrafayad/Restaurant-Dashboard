import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export interface ApiBrand {
  _id: string;
  nameEn: string;
  nameAr?: string;
  name?: string;
  slug?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBrandPayload {
  nameEn: string;
  nameAr?: string;
  image?: string;
}

export const getBrands = async (page = 1, limit = 100): Promise<PaginatedResponse<ApiBrand>> => {
  const res = await clientAxios.get("/brands", { params: { page, limit } });
  return normalizePaginatedResponse<ApiBrand>(res.data, page, limit);
};

export const createBrand = async (data: CreateBrandPayload | FormData): Promise<ApiBrand> => {
  const res = await clientAxios.post("/brands", data);
  return res.data?.data || res.data;
};

export const updateBrand = async (
  id: string,
  data: Partial<CreateBrandPayload> | FormData
): Promise<ApiBrand> => {
  const res = await clientAxios.patch(`/brands/${id}`, data);
  return res.data?.data || res.data;
};

export const deleteBrand = async (id: string): Promise<void> => {
  await clientAxios.delete(`/brands/${id}`);
};
