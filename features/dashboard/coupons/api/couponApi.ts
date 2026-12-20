import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export type CouponDiscountType = "percentage" | "fixed";

export interface ApiCoupon {
  _id: string;
  name: string;
  descriptionEn?: string;
  descriptionAr?: string;
  expire: string;
  discountType?: CouponDiscountType;
  discount: number;
  usageCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCouponPayload {
  name: string;
  descriptionEn?: string;
  descriptionAr?: string;
  expire: string;
  discountType?: CouponDiscountType;
  discount: number;
}

export const getCoupons = async (page = 1, limit = 100): Promise<PaginatedResponse<ApiCoupon>> => {
  const res = await clientAxios.get("/coupon", { params: { page, limit } });
  return normalizePaginatedResponse<ApiCoupon>(res.data, page, limit);
};

export const createCoupon = async (data: CreateCouponPayload): Promise<ApiCoupon> => {
  const res = await clientAxios.post("/coupon", data);
  return res.data?.data || res.data;
};

export const updateCoupon = async (
  id: string,
  data: Partial<CreateCouponPayload>
): Promise<ApiCoupon> => {
  const res = await clientAxios.patch(`/coupon/${id}`, data);
  return res.data?.data || res.data;
};

export const deleteCoupon = async (id: string): Promise<void> => {
  await clientAxios.delete(`/coupon/${id}`);
};
