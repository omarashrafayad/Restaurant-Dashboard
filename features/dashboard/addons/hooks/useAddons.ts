"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAddons,
  createAddon,
  updateAddon,
  deleteAddon,
  AddonQueryParams,
  CreateAddonPayload,
} from "../api/addonApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useAddons = (params: AddonQueryParams = { limit: 100 }) => {
  return useQuery({
    queryKey: ["addons", params],
    queryFn: () => getAddons(params),
  });
};

export const useCreateAddon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAddonPayload) => createAddon(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addons"] });
      toast.success("Addon created successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to create addon"));
    },
  });
};

export const useUpdateAddon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateAddonPayload> }) =>
      updateAddon(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addons"] });
      toast.success("Addon updated successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update addon"));
    },
  });
};

export const useDeleteAddon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAddon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addons"] });
      toast.success("Addon deleted");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete addon"));
    },
  });
};
