import { AxiosResponse } from "axios";

export type DashboardRole = "admin" | "manager" | "delivery" | "user" | string;

export interface User {
  _id: string;
  id?: string;
  name: string;
  fullName?: string;
  email: string;
  phone?: string;
  profileImg?: string;
  role: DashboardRole;
  roles?: string[];
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  message?: string;
  token?: string;
  accessToken?: string;
  data: User;
}

export interface AuthActionResult {
  success: boolean;
  data?: AuthResponse;
  error?: string;
  message?: string;
  response?: AxiosResponse;
}
