import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export interface ApiSubcategory {
  _id: string;
  nameEn: string;
  nameAr?: string;
  name?: string;
  slug?: string;
  category?: { _id: string; nameEn?: string; nameAr?: string; name?: string } | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSubcategoryPayload {
  nameEn: string;
  nameAr?: string;
  category: string;
}

export const getSubcategories = async (
  page = 1,
  limit = 100
): Promise<PaginatedResponse<ApiSubcategory>> => {
  const res = await clientAxios.get("/subcategories", {
    params: { page, limit },
  });
  return normalizePaginatedResponse<ApiSubcategory>(res.data, page, limit);
};

export const getSubcategoriesByCategory = async (
  categoryId: string,
  page = 1,
  limit = 100
): Promise<PaginatedResponse<ApiSubcategory>> => {
  const res = await clientAxios.get(`/categories/${categoryId}/subcategories`, {
    params: { page, limit },
  });
  return normalizePaginatedResponse<ApiSubcategory>(res.data, page, limit);
};

export const createSubcategory = async (data: CreateSubcategoryPayload): Promise<ApiSubcategory> => {
  const res = await clientAxios.post("/subcategories", data);
  return res.data?.data || res.data;
};

export const updateSubcategory = async (
  id: string,
  data: Partial<CreateSubcategoryPayload>
): Promise<ApiSubcategory> => {
  const res = await clientAxios.patch(`/subcategories/${id}`, data);
  return res.data?.data || res.data;
};

export const deleteSubcategory = async (id: string): Promise<void> => {
  await clientAxios.delete(`/subcategories/${id}`);
};
