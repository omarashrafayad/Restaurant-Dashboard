"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getReviews, getOrderReviews, deleteReview } from "../api/reviewApi";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useReviews = (page = 1) => {
  return useQuery({
    queryKey: ["reviews", page],
    queryFn: () => getReviews(page),
  });
};

export const useOrderReviews = (page = 1, maxRating?: number) => {
  return useQuery({
    queryKey: ["order-reviews", page, maxRating],
    queryFn: () => getOrderReviews(page, 20, maxRating),
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review deleted");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete review"));
    },
  });
};
