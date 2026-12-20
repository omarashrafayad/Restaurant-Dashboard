import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const FALLBACK_API_URL = "https://api.mohamedelgedawy.com/api/v1";

export function cn(...inputs: ClassValue[]) {
  try {
    return twMerge(clsx(inputs));
  } catch {
    return clsx(inputs);
  }
}

export function resolveImageUrl(src?: string | null): string | undefined {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || FALLBACK_API_URL;
  const origin = apiUrl.replace(/\/api\/v1\/?$/, "").replace(/\/+$/, "");
  const clean = trimmed.replace(/^\/+/, "");
  return clean.startsWith("uploads/") ? `${origin}/${clean}` : `${origin}/uploads/${clean}`;
}
