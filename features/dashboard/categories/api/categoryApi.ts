import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";
import { ApiCategory, CreateCategoryPayload } from "../types/category.types";

export type { ApiCategory, CreateCategoryPayload };

export const getCategories = async (
  page = 1,
  limit = 100
): Promise<PaginatedResponse<ApiCategory>> => {
  const res = await clientAxios.get("/categories", {
    params: { page, limit },
  });
  return normalizePaginatedResponse<ApiCategory>(res.data, page, limit);
};

export const getCategoryById = async (id: string): Promise<ApiCategory> => {
  const res = await clientAxios.get(`/categories/${id}`);
  return res.data?.data || res.data;
};

export const createCategory = async (
  data: CreateCategoryPayload | FormData
): Promise<ApiCategory> => {
  const res = await clientAxios.post("/categories", data);
  return res.data?.data || res.data;
};

export const updateCategory = async (
  id: string,
  data: Partial<CreateCategoryPayload> | FormData
): Promise<ApiCategory> => {
  const res = await clientAxios.patch(`/categories/${id}`, data);
  return res.data?.data || res.data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await clientAxios.delete(`/categories/${id}`);
};
