import axios from "axios";

export const getErrorMessage = (err: unknown, fallback = "Something went wrong."): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | {
          message?: string | string[];
          errors?: Array<{ field?: string; message?: string }>;
        }
      | undefined;

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      const msgs = data.errors.map((e) => e.message).filter(Boolean);
      if (msgs.length > 0) return msgs.join(", ");
    }

    if (Array.isArray(data?.message) && data.message.length > 0) {
      return data.message.join(", ");
    }

    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }

    return err.message || fallback;
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return fallback;
};
