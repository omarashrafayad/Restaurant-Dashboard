"use server";
import axios, { AxiosInstance } from "axios";
import { cookies } from "next/headers";

// const API_URL ="https://api.mohamedelgedawy.com/api/v1";
 const API_URL ="http://localhost:5000/api/v1";



export const serverAxios: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

serverAxios.interceptors.request.use(async (config) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const locale = cookieStore.get("NEXT_LOCALE")?.value;
  if (config.headers) {
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (locale) {
      config.headers["Accept-Language"] = locale;
    }
  }
  return config;
});

export default serverAxios;
