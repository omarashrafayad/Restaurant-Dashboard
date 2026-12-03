import { z } from "zod";

const optionalNumber = z.preprocess(
  (val) => {
    if (val === "" || val === null || val === undefined || Number.isNaN(val)) {
      return undefined;
    }
    return Number(val);
  },
  z.number().min(0, "Value must be 0 or greater").optional()
);

export const createProductSchema = z
  .object({
    nameEn: z
      .string()
      .trim()
      .min(3, "English name must be at least 3 characters")
      .max(100, "English name must be at most 100 characters"),
    nameAr: z.string().trim().max(100, "Arabic name must be at most 100 characters").optional(),
    descriptionEn: z.string().trim().max(2000).optional(),
    descriptionAr: z.string().trim().max(2000).optional(),
    price: z.coerce
      .number()
      .min(0, "Price must be positive")
      .max(200000, "Price cannot exceed 200,000"),
    priceAfterDiscount: optionalNumber,
    category: z.string().min(1, "Category is required"),
    subcategories: z.array(z.string()).optional(),
    brand: z.string().optional(),
    quantity: optionalNumber,
    trackStock: z.boolean().optional(),
    isAvailable: z.boolean().optional(),
    new: z.boolean().optional(),
    colorsText: z.string().optional(),
  })
  .refine(
    (data) =>
      data.priceAfterDiscount === undefined || data.priceAfterDiscount < data.price,
    {
      message: "Discount price must be lower than regular price",
      path: ["priceAfterDiscount"],
    }
  );

export type CreateProductFormData = z.infer<typeof createProductSchema>;
