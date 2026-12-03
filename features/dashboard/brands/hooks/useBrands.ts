"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
  CreateBrandPayload,
} from "../api/brandApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useBrands = (page = 1, limit = 100) => {
  return useQuery({
    queryKey: ["brands", page, limit],
    queryFn: () => getBrands(page, limit),
  });
};

export const useCreateBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBrandPayload | FormData) => createBrand(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success("Brand created!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to create brand"));
    },
  });
};

export const useUpdateBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateBrandPayload> | FormData;
    }) => updateBrand(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success("Brand updated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update brand"));
    },
  });
};

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBrand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success("Brand deleted");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete brand"));
    },
  });
};
