import clientAxios from "@/lib/axios/clientAxios";
import {
  ApiProduct,
  CreateProductPayload,
  ProductQueryParams,
} from "../types/product.types";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export const getProducts = async (
  params: ProductQueryParams = {}
): Promise<PaginatedResponse<ApiProduct>> => {
  const queryParams: Record<string, any> = {};
  if (params.page !== undefined) queryParams.page = params.page;
  if (params.limit !== undefined) queryParams.limit = params.limit;
  if (params.keyword && params.keyword.trim()) queryParams.keyword = params.keyword.trim();
  if (params.category && params.category !== "all") queryParams.category = params.category;
  if (params.available !== undefined) queryParams.available = params.available;
  if (params.minPrice !== undefined) queryParams.minPrice = params.minPrice;
  if (params.maxPrice !== undefined) queryParams.maxPrice = params.maxPrice;
  if (params.minRating !== undefined) queryParams.minRating = params.minRating;
  if (params.sort) queryParams.sort = params.sort;

  const res = await clientAxios.get("/products/manage", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  });

  return normalizePaginatedResponse<ApiProduct>(res.data, params.page, params.limit);
};

export const getProductById = async (id: string): Promise<ApiProduct> => {
  const res = await clientAxios.get(`/products/${id}`);
  return res.data?.data || res.data;
};

export const createProduct = async (
  data: CreateProductPayload | FormData
): Promise<ApiProduct> => {
  const res = await clientAxios.post("/products", data);
  return res.data?.data || res.data;
};

export const updateProduct = async (
  id: string,
  data: Partial<CreateProductPayload> | FormData
): Promise<ApiProduct> => {
  const res = await clientAxios.patch(`/products/${id}`, data);
  return res.data?.data || res.data;
};

export const deleteProduct = async (id: string): Promise<void> => {
  await clientAxios.delete(`/products/${id}`);
};
