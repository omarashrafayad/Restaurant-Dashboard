import { z } from "zod";

export const categorySchema = z.object({
  nameEn: z
    .string()
    .trim()
    .min(2, "English name must be at least 2 characters")
    .max(64, "English name must be at most 64 characters"),
  nameAr: z
    .string()
    .trim()
    .max(64, "Arabic name must be at most 64 characters")
    .refine((val) => !val || val.length >= 2, {
      message: "Arabic name must be at least 2 characters",
    })
    .optional(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;
