import clientAxios from "@/lib/axios/clientAxios";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export interface ApiPromotion {
  _id: string;
  titleEn: string;
  titleAr?: string;
  title?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  description?: string;
  banner?: string;
  discountPercentage: number;
  target?: "all" | "category" | "products";
  categories?: Array<{ _id: string; nameEn?: string; nameAr?: string; name?: string } | string>;
  products?: Array<{ _id: string; nameEn?: string; nameAr?: string; title?: string } | string>;
  daysOfWeek?: number[];
  startTime?: string;
  endTime?: string;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  isRunning?: boolean;
  notifyCustomers?: boolean;
  createdAt?: string;
}

export interface CreatePromotionPayload {
  titleEn: string;
  titleAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  discountPercentage: number;
  target?: "all" | "category" | "products";
  categories?: string[];
  products?: string[];
  daysOfWeek?: number[];
  startTime?: string;
  endTime?: string;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  notifyCustomers?: boolean;
}

export interface QuickApplyPayload {
  discountPercentage: number;
  target?: "all" | "category" | "products";
  categoryId?: string;
  productIds?: string[];
  endDate?: string;
  title?: string;
}

export interface QuickRemovePayload {
  target?: "all" | "category" | "products";
  categoryId?: string;
  productIds?: string[];
}

export const getPromotions = async (
  page = 1,
  limit = 100
): Promise<PaginatedResponse<ApiPromotion>> => {
  const res = await clientAxios.get("/promotions", { params: { page, limit } });
  return normalizePaginatedResponse<ApiPromotion>(res.data, page, limit);
};

export const createPromotion = async (
  data: CreatePromotionPayload,
  bannerFile?: File | null
): Promise<ApiPromotion> => {
  const res = await clientAxios.post("/promotions", data);
  const created: ApiPromotion = res.data?.data || res.data;

  if (bannerFile && created?._id) {
    const fd = new FormData();
    fd.append("banner", bannerFile);
    const patched = await clientAxios.patch(`/promotions/${created._id}`, fd);
    return patched.data?.data || patched.data;
  }

  return created;
};

export const updatePromotion = async (
  id: string,
  data: Partial<CreatePromotionPayload>,
  bannerFile?: File | null
): Promise<ApiPromotion> => {
  const res = await clientAxios.patch(`/promotions/${id}`, data);
  let updated: ApiPromotion = res.data?.data || res.data;

  if (bannerFile) {
    const fd = new FormData();
    fd.append("banner", bannerFile);
    const patched = await clientAxios.patch(`/promotions/${id}`, fd);
    updated = patched.data?.data || patched.data;
  }

  return updated;
};

export const quickApplyDiscount = async (data: QuickApplyPayload) => {
  const res = await clientAxios.post("/promotions/quick-apply", data);
  return res.data?.data || res.data;
};

export const quickRemoveDiscount = async (data: QuickRemovePayload) => {
  const res = await clientAxios.post("/promotions/quick-remove", data);
  return res.data?.data || res.data;
};

export const deletePromotion = async (id: string): Promise<void> => {
  await clientAxios.delete(`/promotions/${id}`);
};
