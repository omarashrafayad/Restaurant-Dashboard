import clientAxios from "@/lib/axios/clientAxios";
import { ApiUser, CreateUserPayload, UserQueryParams } from "../types/user.types";
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination";

export const getUsers = async (
  params: UserQueryParams = {}
): Promise<PaginatedResponse<ApiUser>> => {
  const queryParams: Record<string, any> = {};
  if (params.page !== undefined) queryParams.page = params.page;
  if (params.limit !== undefined) queryParams.limit = params.limit;
  if (params.ignoreLimit !== undefined) queryParams.ignoreLimit = params.ignoreLimit;
  if (params.sort) queryParams.sort = params.sort;
  if (params.keyword && params.keyword.trim()) queryParams.keyword = params.keyword.trim();

  const res = await clientAxios.get("/user", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  });

  return normalizePaginatedResponse<ApiUser>(res.data, params.page, params.limit);
};

export const getDeliveryDrivers = async (): Promise<ApiUser[]> => {
  const res = await getUsers({ ignoreLimit: true });
  return res.items.filter(
    (u) => u.role?.toLowerCase() === "delivery" && u.active !== false
  );
};

export const getUserById = async (id: string): Promise<ApiUser> => {
  const res = await clientAxios.get(`/user/${id}`);
  return res.data?.data || res.data;
};

export const createUser = async (data: CreateUserPayload | FormData): Promise<ApiUser> => {
  const res = await clientAxios.post("/user", data);
  return res.data?.data || res.data;
};

export const updateUser = async (
  id: string,
  data: Partial<CreateUserPayload> | FormData
): Promise<ApiUser> => {
  const res = await clientAxios.patch(`/user/${id}`, data);
  return res.data?.data || res.data;
};

export const changeUserPassword = async (id: string, password: string): Promise<void> => {
  await clientAxios.patch(`/user/changePassword/${id}`, { password });
};

export const deleteUser = async (id: string): Promise<void> => {
  await clientAxios.delete(`/user/${id}`);
};
