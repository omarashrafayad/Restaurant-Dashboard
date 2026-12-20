import { useAuthStore } from "@/stores/useAuthStore";
import axios, { AxiosInstance } from "axios";

// export const API_URL ="https://api.mohamedelgedawy.com/api/v1";
export const API_URL ="http://localhost:5000/api/v1";

export const clientAxios: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: { Accept: "application/json" },
});

clientAxios.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  config.headers = config.headers ?? {};
  if (token) {
    config.headers.Authorization = token.startsWith("Bearer ")
      ? token
      : `Bearer ${token}`;
  }
  if (typeof document !== "undefined" && document.documentElement.lang) {
    config.headers["Accept-Language"] = document.documentElement.lang;
  }
  return config;
});

export default clientAxios;
