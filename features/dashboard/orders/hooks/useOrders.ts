"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getOrders,
  getDeliveryOrders,
  getOrderById,
  acceptOrder,
  rejectOrder,
  updateOrderStatus,
  markOrderDelivered,
  markOrderPaid,
  deleteOrder,
} from "../api/orderApi";
import { OrderQueryParams, OrderStatus } from "../types/order.types";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useOrders = (params: OrderQueryParams = {}) => {
  return useQuery({
    queryKey: ["orders", params],
    queryFn: () => getOrders(params),
    refetchInterval: 15000,
  });
};

export const useDeliveryOrders = (params: OrderQueryParams = {}) => {
  return useQuery({
    queryKey: ["delivery-orders", params],
    queryFn: () => getDeliveryOrders(params),
    refetchInterval: 15000,
  });
};

export const useOrder = (orderId: string) => {
  return useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: !!orderId,
  });
};

export const useAcceptOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, eta }: { orderId: string; eta?: number }) =>
      acceptOrder(orderId, eta),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ["active-orders"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
      toast.success("Order accepted and sent to kitchen!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to accept order"));
    },
  });
};

export const useRejectOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason: string }) =>
      rejectOrder(orderId, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ["active-orders"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
      toast.success("Order rejected");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to reject order"));
    },
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      status,
      deliveryId,
      estimatedDeliveryMinutes,
      reason,
      reasonAr,
    }: {
      orderId: string;
      status: OrderStatus;
      deliveryId?: string;
      estimatedDeliveryMinutes?: number;
      reason?: string;
      reasonAr?: string;
    }) =>
      updateOrderStatus(orderId, {
        status,
        deliveryId,
        estimatedDeliveryMinutes,
        reason,
        reasonAr,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ["active-orders"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
      toast.success(
        variables.status === "on_the_way"
          ? "Driver assigned and order dispatched!"
          : "Order status updated"
      );
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update order status"));
    },
  });
};

export const useMarkOrderDelivered = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => markOrderDelivered(orderId),
    onSuccess: (_, orderId) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["active-orders"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
      toast.success("Order marked as delivered!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to mark delivered"));
    },
  });
};

export const useMarkOrderPaid = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => markOrderPaid(orderId),
    onSuccess: (_, orderId) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      toast.success("Order marked as paid");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to mark paid"));
    },
  });
};

export const useDeleteOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => deleteOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["active-orders"] });
      toast.success("Order deleted");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete order"));
    },
  });
};
