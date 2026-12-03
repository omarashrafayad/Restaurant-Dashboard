"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPromotions,
  createPromotion,
  updatePromotion,
  quickApplyDiscount,
  quickRemoveDiscount,
  deletePromotion,
  CreatePromotionPayload,
  QuickApplyPayload,
  QuickRemovePayload,
} from "../api/promotionApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const usePromotions = (page = 1, limit = 100) => {
  return useQuery({
    queryKey: ["promotions", page, limit],
    queryFn: () => getPromotions(page, limit),
  });
};

export const useCreatePromotion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      data,
      bannerFile,
    }: {
      data: CreatePromotionPayload;
      bannerFile?: File | null;
    }) => createPromotion(data, bannerFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Promotion deal created!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to create promotion"));
    },
  });
};

export const useUpdatePromotion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
      bannerFile,
    }: {
      id: string;
      data: Partial<CreatePromotionPayload>;
      bannerFile?: File | null;
    }) => updatePromotion(id, data, bannerFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Promotion updated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update promotion"));
    },
  });
};

export const useQuickApplyDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: QuickApplyPayload) => quickApplyDiscount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Quick discount applied!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to apply quick discount"));
    },
  });
};

export const useQuickRemoveDiscount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: QuickRemovePayload) => quickRemoveDiscount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Discount removed");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to remove discount"));
    },
  });
};

export const useDeletePromotion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePromotion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Promotion deleted");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete promotion"));
    },
  });
};
