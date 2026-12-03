import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export interface ApiReview {
  _id: string;
  ratings: number;
  title?: string;
  user?: { _id: string; name: string };
  product?: { _id: string; nameEn?: string; title?: string };
  createdAt?: string;
}

export interface ApiOrderReview {
  _id: string;
  orderNumber?: number;
  customer?: { name?: string; phone?: string };
  totalOrderPrice?: number;
  review: {
    ratings: number;
    comment?: string;
    createdAt?: string;
  };
  deliveredAt?: string;
  createdAt?: string;
}

export const getReviews = async (page = 1, limit = 20): Promise<PaginatedResponse<ApiReview>> => {
  const res = await clientAxios.get("/review", { params: { page, limit } });
  return normalizePaginatedResponse<ApiReview>(res.data, page, limit);
};

export const getOrderReviews = async (
  page = 1,
  limit = 20,
  maxRating?: number
): Promise<PaginatedResponse<ApiOrderReview>> => {
  const res = await clientAxios.get("/reports/reviews", {
    params: { page, limit, ...(maxRating ? { maxRating } : {}) },
  });
  return normalizePaginatedResponse<ApiOrderReview>(res.data, page, limit);
};

export const deleteReview = async (id: string): Promise<void> => {
  await clientAxios.delete(`/review/${id}`);
};
