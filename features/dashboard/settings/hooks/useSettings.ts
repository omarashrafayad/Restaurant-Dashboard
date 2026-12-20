"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSettings,
  getOpeningHours,
  updateSettings,
  updateOpeningHours,
  toggleAcceptingOrders,
  UpdateSettingsPayload,
  UpdateOpeningHoursPayload,
} from "../api/settingsApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useSettings = (enabled = true) => {
  return useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
    enabled,
  });
};

export const useOpeningHours = (enabled = true) => {
  return useQuery({
    queryKey: ["settings-opening-hours"],
    queryFn: getOpeningHours,
    enabled,
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateSettingsPayload) => updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      queryClient.invalidateQueries({ queryKey: ["settings-opening-hours"] });
      toast.success("Settings updated successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update settings"));
    },
  });
};

export const useUpdateOpeningHours = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateOpeningHoursPayload) => updateOpeningHours(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      queryClient.invalidateQueries({ queryKey: ["settings-opening-hours"] });
      toast.success("Opening hours updated successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update opening hours"));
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
      queryClient.invalidateQueries({ queryKey: ["settings-opening-hours"] });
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
