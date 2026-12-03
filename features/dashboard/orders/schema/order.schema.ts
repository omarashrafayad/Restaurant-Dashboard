import { z } from "zod";

export const acceptOrderSchema = z.object({
  estimatedDeliveryMinutes: z.number().min(5, "Minimum 5 minutes").max(180, "Maximum 180 minutes"),
});

export const rejectOrderSchema = z.object({
  reason: z.string().min(3, "Please provide a reason for rejecting the order"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "accepted",
    "preparing",
    "out-for-delivery",
    "delivered",
    "rejected",
    "cancelled",
  ]),
  reason: z.string().optional(),
});

export type AcceptOrderFormData = z.infer<typeof acceptOrderSchema>;
export type RejectOrderFormData = z.infer<typeof rejectOrderSchema>;
export type UpdateOrderStatusFormData = z.infer<typeof updateOrderStatusSchema>;
