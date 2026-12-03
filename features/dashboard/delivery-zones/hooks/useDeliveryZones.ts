"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDeliveryZones,
  createDeliveryZone,
  updateDeliveryZone,
  deleteDeliveryZone,
  CreateDeliveryZonePayload,
} from "../api/deliveryZoneApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useDeliveryZones = (page = 1, limit = 100) => {
  return useQuery({
    queryKey: ["delivery-zones", page, limit],
    queryFn: () => getDeliveryZones(page, limit),
  });
};

export const useCreateDeliveryZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDeliveryZonePayload) => createDeliveryZone(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delivery-zones"] });
      toast.success("Delivery zone saved!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to create delivery zone"));
    },
  });
};

export const useUpdateDeliveryZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateDeliveryZonePayload> }) =>
      updateDeliveryZone(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delivery-zones"] });
      toast.success("Delivery zone updated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update zone"));
    },
  });
};

export const useDeleteDeliveryZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDeliveryZone(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delivery-zones"] });
      toast.success("Delivery zone removed");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete zone"));
    },
  });
};
