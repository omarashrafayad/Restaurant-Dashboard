"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSettings,
  updateSettings,
  toggleAcceptingOrders,
  UpdateSettingsPayload,
} from "../api/settingsApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useSettings = () => {
  return useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateSettingsPayload) => updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Settings updated successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update settings"));
    },
  });
};

export const useToggleAcceptingOrders = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      acceptingOrders: boolean;
      pausedMessageEn?: string;
      pausedMessageAr?: string;
    }) => toggleAcceptingOrders(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success(
        data?.acceptingOrders
          ? "Store is now LIVE and receiving orders!"
          : "Store paused: customers will see paused message."
      );
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to toggle store status"));
    },
  });
};
