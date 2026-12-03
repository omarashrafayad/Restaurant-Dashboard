"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSubcategories,
  getSubcategoriesByCategory,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  CreateSubcategoryPayload,
} from "../api/subcategoryApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useSubcategories = (page = 1, limit = 100) => {
  return useQuery({
    queryKey: ["subcategories", page, limit],
    queryFn: () => getSubcategories(page, limit),
  });
};

export const useCategorySubcategories = (categoryId?: string) => {
  return useQuery({
    queryKey: ["subcategories", "by-category", categoryId],
    queryFn: () => getSubcategoriesByCategory(categoryId!),
    enabled: !!categoryId,
  });
};

export const useCreateSubcategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSubcategoryPayload) => createSubcategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcategories"] });
      toast.success("Subcategory created!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to create subcategory"));
    },
  });
};

export const useUpdateSubcategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateSubcategoryPayload> }) =>
      updateSubcategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcategories"] });
      toast.success("Subcategory updated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update subcategory"));
    },
  });
};

export const useDeleteSubcategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSubcategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcategories"] });
      toast.success("Subcategory deleted");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete subcategory"));
    },
  });
};
