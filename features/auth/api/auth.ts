"use server";

import serverAxios from "@/lib/axios/serverAxios";
import { cookies } from "next/headers";
import { AxiosError } from "axios";
import { AuthActionResult, AuthResponse, User } from "@/features/auth/types/auth.types";

const ALLOWED_DASHBOARD_ROLES = new Set(["admin", "manager", "delivery"]);

export const loginAction = async (data: {
  email: string;
  password: string;
}): Promise<AuthActionResult> => {
  try {
    const res = await serverAxios.post<AuthResponse>("/auth/login", data);
    const token = res.data.token || res.data.accessToken;
    const role = res.data.data?.role?.toLowerCase();

    if (!role || !ALLOWED_DASHBOARD_ROLES.has(role)) {
      return {
        success: false,
        error: "This portal is for restaurant staff and delivery drivers only.",
      };
    }

    if (token) {
      const cookieStore = await cookies();
      cookieStore.set({
        name: "token",
        value: token,
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });

      cookieStore.set({
        name: "role",
        value: role,
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return { success: true, data: res.data };
  } catch (err) {
    const error = err as AxiosError<{ message?: string; errors?: any }>;
    console.error("Login error:", error?.response?.data || error.message);
    const message =
      error?.response?.data?.message ||
      (Array.isArray((error?.response?.data as any)?.errors)
        ? (error?.response?.data as any)?.errors[0]?.message
        : "Incorrect email or password");
    return {
      success: false,
      error: message,
    };
  }
};

export async function getProfile(): Promise<{ user: User | null; token: string | null }> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token || token === "undefined" || token === "null") {
      return { user: null, token: null };
    }

    const response = await serverAxios.get<{ data?: User } | User>("/user/getMe");
    const raw = response.data;
    const user = (raw && "data" in raw && (raw as any).data ? (raw as any).data : raw) as User;

    if (user && !user.fullName && user.name) {
      user.fullName = user.name;
    }
    if (user && !user.roles && user.role) {
      user.roles = [user.role];
    }

    return { user: user || null, token };
  } catch (error) {
    return { user: null, token: null };
  }
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("token");
  cookieStore.delete("role");
}
