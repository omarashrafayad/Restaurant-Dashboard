"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUsers,
  getDeliveryDrivers,
  getUserById,
  createUser,
  updateUser,
  changeUserPassword,
  deleteUser,
} from "../api/userApi";
import { CreateUserPayload, UserQueryParams } from "../types/user.types";
import { toast } from "sonner";
import { getErrorMessage } from "@/components/shared/globalErrorMessage";

export const useUsers = (params: UserQueryParams = {}) => {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => getUsers(params),
  });
};

export const useDeliveryDrivers = (enabled = true) => {
  return useQuery({
    queryKey: ["delivery-drivers"],
    queryFn: getDeliveryDrivers,
    enabled,
  });
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => getUserById(id),
    enabled: !!id,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserPayload | FormData) => createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["delivery-drivers"] });
      toast.success("Account created successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to create user account"));
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateUserPayload> | FormData;
    }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["delivery-drivers"] });
      toast.success("Account updated successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update account"));
    },
  });
};

export const useChangeUserPassword = () => {
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      changeUserPassword(id, password),
    onSuccess: () => {
      toast.success("Password updated successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to change password"));
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["delivery-drivers"] });
      toast.success("Account deleted");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete account"));
    },
  });
};
