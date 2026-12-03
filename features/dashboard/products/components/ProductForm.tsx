"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, Upload, X, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { UniSelect } from "@/components/shared/UniSelect";
import { createProductSchema, CreateProductFormData } from "../schema/product.schema";
import { ApiProduct } from "../types/product.types";
import { useCategories } from "@/features/dashboard/categories/hooks/useCategories";
import { useBrands } from "@/features/dashboard/brands/hooks/useBrands";
import { useCategorySubcategories } from "@/features/dashboard/subcategories/hooks/useSubcategories";
import { resolveImageUrl } from "@/lib/utils";

interface ProductFormProps {
  initialProduct?: ApiProduct;
  isSubmitting: boolean;
  submitLabel: string;
  submittingLabel: string;
  onSubmitFormData: (formData: FormData) => void;
  onCancel: () => void;
}

const getRefId = (ref: unknown): string => {
  if (!ref) return "";
  if (typeof ref === "string") return ref;
  if (typeof ref === "object" && "_id" in ref) {
    return String((ref as { _id?: string })._id || "");
  }
  return "";
};

export function ProductForm({
  initialProduct,
  isSubmitting,
  submitLabel,
  submittingLabel,
  onSubmitFormData,
  onCancel,
}: ProductFormProps) {
  const isEditing = !!initialProduct;

  const { data: categoriesRes, isLoading: isCategoriesLoading } = useCategories();
  const { data: brandsRes, isLoading: isBrandsLoading } = useBrands();
  const categories = categoriesRes?.items || [];
  const brands = brandsRes?.items || [];

  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [coverPreview, setCoverPreview] = React.useState<string | undefined>(
    resolveImageUrl(initialProduct?.imageCover)
  );
  const [galleryFiles, setGalleryFiles] = React.useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = React.useState<string[]>([]);

  const form = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema) as any,
    defaultValues: {
      nameEn: initialProduct?.nameEn || initialProduct?.title || "",
      nameAr: initialProduct?.nameAr || initialProduct?.titleAr || "",
      descriptionEn: initialProduct?.descriptionEn || initialProduct?.description || "",
      descriptionAr: initialProduct?.descriptionAr || "",
      price: initialProduct?.price ?? 0,
      priceAfterDiscount: initialProduct?.priceAfterDiscount ?? undefined,
      category: getRefId(initialProduct?.category),
      subcategories: (initialProduct?.subcategories || []).map(getRefId).filter(Boolean),
      brand: getRefId(initialProduct?.brand) || "__none__",
      quantity: initialProduct?.quantity ?? 50,
      trackStock: initialProduct?.trackStock ?? false,
      isAvailable: initialProduct?.isAvailable ?? true,
      new: initialProduct?.new ?? false,
      colorsText: (initialProduct?.colors || []).join(", "),
    },
  });

  React.useEffect(() => {
    if (!initialProduct) return;
    form.reset({
      nameEn: initialProduct.nameEn || initialProduct.title || "",
      nameAr: initialProduct.nameAr || initialProduct.titleAr || "",
      descriptionEn: initialProduct.descriptionEn || initialProduct.description || "",
      descriptionAr: initialProduct.descriptionAr || "",
      price: initialProduct.price ?? 0,
      priceAfterDiscount: initialProduct.priceAfterDiscount ?? undefined,
      category: getRefId(initialProduct.category),
      subcategories: (initialProduct.subcategories || []).map(getRefId).filter(Boolean),
      brand: getRefId(initialProduct.brand) || "__none__",
      quantity: initialProduct.quantity ?? 50,
      trackStock: initialProduct.trackStock ?? false,
      isAvailable: initialProduct.isAvailable ?? true,
      new: initialProduct.new ?? false,
      colorsText: (initialProduct.colors || []).join(", "),
    });
    setCoverPreview(resolveImageUrl(initialProduct.imageCover));
    setCoverFile(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
  }, [initialProduct, form]);

  React.useEffect(() => {
    return () => {
      if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
      galleryPreviews.forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
  }, [coverPreview, galleryPreviews]);

  const selectedCategory = useWatch({ control: form.control, name: "category" });
  const selectedSubcategories = useWatch({ control: form.control, name: "subcategories" }) || [];

  const { data: subcategoriesRes, isLoading: isSubcategoriesLoading } =
    useCategorySubcategories(selectedCategory);
  const subcategories = subcategoriesRes?.items || [];

  const handleCategoryChange = (newCatId: string) => {
    if (newCatId !== selectedCategory) {
      form.setValue("subcategories", []);
    }
  };

  const toggleSubcategory = (subId: string) => {
    const current = form.getValues("subcategories") || [];
    const next = current.includes(subId)
      ? current.filter((id) => id !== subId)
      : [...current, subId];
    form.setValue("subcategories", next);
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;
    const combined = [...galleryFiles, ...picked].slice(0, 5);
    setGalleryFiles(combined);
    setGalleryPreviews(combined.map((f) => URL.createObjectURL(f)));
  };

  const removeGalleryFile = (idx: number) => {
    const nextFiles = galleryFiles.filter((_, i) => i !== idx);
    setGalleryFiles(nextFiles);
    setGalleryPreviews(nextFiles.map((f) => URL.createObjectURL(f)));
  };

  const onSubmit = (data: CreateProductFormData) => {
    const fd = new FormData();
    fd.append("nameEn", data.nameEn.trim());
    if (data.nameAr && data.nameAr.trim()) fd.append("nameAr", data.nameAr.trim());
    if (data.descriptionEn && data.descriptionEn.trim()) {
      fd.append("descriptionEn", data.descriptionEn.trim());
    }
    if (data.descriptionAr && data.descriptionAr.trim()) {
      fd.append("descriptionAr", data.descriptionAr.trim());
    }

    fd.append("price", String(data.price));
    if (
      data.priceAfterDiscount !== undefined &&
      !Number.isNaN(data.priceAfterDiscount)
    ) {
      fd.append("priceAfterDiscount", String(data.priceAfterDiscount));
    }

    fd.append("category", data.category);

    const subs = data.subcategories || [];
    if (subs.length > 0 || isEditing) {
      fd.append("subcategories", JSON.stringify(subs));
    }

    if (data.brand && data.brand !== "__none__") {
      fd.append("brand", data.brand);
    }

    if (data.quantity !== undefined && !Number.isNaN(data.quantity)) {
      fd.append("quantity", String(data.quantity));
    }

    fd.append("isAvailable", String(data.isAvailable ?? true));
    fd.append("trackStock", String(data.trackStock ?? false));
    fd.append("new", String(data.new ?? false));

    const colors = (data.colorsText || "")
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    if (colors.length > 0 || isEditing) {
      fd.append("colors", JSON.stringify(colors));
    }

    if (coverFile) {
      fd.append("imageCover", coverFile);
    }
    galleryFiles.forEach((file) => {
      fd.append("images", file);
    });

    onSubmitFormData(fd);
  };

  const categoryOptions = categories.map((c) => ({
    label: c.nameEn || c.name || "Category",
    value: c._id,
  }));

  const brandOptions = [
    { label: "No Brand", value: "__none__" },
    ...brands.map((b) => ({
      label: b.nameEn || b.name || "Brand",
      value: b._id,
    })),
  ];

  const existingImages = (initialProduct?.images || [])
    .map((img) => resolveImageUrl(img))
    .filter((u): u is string => Boolean(u));

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Names */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UniInput
            control={form.control}
            name="nameEn"
            label="Product Name (English)"
            placeholder="e.g., Take Five Classic Burger"
            required
          />
          <UniInput
            control={form.control}
            name="nameAr"
            label="Product Name (Arabic)"
            placeholder="e.g., برجر كلاسيك تيك فايف"
          />
        </div>

        {/* Category & Brand */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UniSelect
            control={form.control}
            name="category"
            label="Category"
            placeholder="Select dish category"
            options={categoryOptions}
            isLoading={isCategoriesLoading}
            onChangeCallback={handleCategoryChange}
            required
          />
          <UniSelect
            control={form.control}
            name="brand"
            label="Brand (Optional)"
            placeholder="Select brand"
            options={brandOptions}
            isLoading={isBrandsLoading}
          />
        </div>

        {/* Subcategories */}
        {selectedCategory && (
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-2">
              Subcategories (Optional)
            </label>
            {isSubcategoriesLoading ? (
              <span className="text-xs text-zinc-400">Loading subcategories...</span>
            ) : subcategories.length === 0 ? (
              <span className="text-xs text-zinc-400">
                No subcategories under this category.
              </span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {subcategories.map((sub) => {
                  const checked = selectedSubcategories.includes(sub._id);
                  return (
                    <button
                      key={sub._id}
                      type="button"
                      onClick={() => toggleSubcategory(sub._id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        checked
                          ? "bg-amber-50 border-brand-orange text-amber-900"
                          : "bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      {sub.nameEn || sub.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Pricing & Quantity */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              Regular Price (EGP) *
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
              {...form.register("price")}
            />
            {form.formState.errors.price && (
              <span className="text-xs text-red-500 mt-1 block">
                {form.formState.errors.price.message}
              </span>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              Discount Price (EGP)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Optional permanent sale price"
              className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
              {...form.register("priceAfterDiscount")}
            />
            {form.formState.errors.priceAfterDiscount && (
              <span className="text-xs text-red-500 mt-1 block">
                {form.formState.errors.priceAfterDiscount.message}
              </span>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              Stock Quantity
            </label>
            <input
              type="number"
              min="0"
              className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
              {...form.register("quantity")}
            />
            {form.formState.errors.quantity && (
              <span className="text-xs text-red-500 mt-1 block">
                {form.formState.errors.quantity.message}
              </span>
            )}
          </div>
        </div>

        {/* Descriptions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              Description (English)
            </label>
            <textarea
              rows={3}
              placeholder="e.g., 150g beef patty, cheddar, lettuce, house sauce"
              className="w-full p-3 rounded-xl border border-zinc-200 text-xs outline-none resize-none"
              {...form.register("descriptionEn")}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              Description (Arabic)
            </label>
            <textarea
              rows={3}
              placeholder="مثال: قطعة لحم 150 جرام مع شيدر وخس وصوص البيت"
              className="w-full p-3 rounded-xl border border-zinc-200 text-xs outline-none resize-none"
              {...form.register("descriptionAr")}
            />
          </div>
        </div>

        {/* Colors */}
        <UniInput
          control={form.control}
          name="colorsText"
          label="Variants / Colors (Comma-separated, optional)"
          placeholder="e.g., Spicy, Regular, Large"
        />

        {/* Cover Image & Gallery Upload (FormData) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-zinc-100">
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-2">
              Cover Image (File Upload)
            </label>
            <div className="flex items-center gap-3">
              {coverPreview && (
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="size-16 rounded-xl object-cover border border-zinc-200 shrink-0"
                />
              )}
              <label className="flex-1 flex items-center justify-center gap-2 h-16 px-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 hover:bg-zinc-100/70 text-xs font-medium text-zinc-600 cursor-pointer transition-colors">
                <Upload className="size-4 text-zinc-400" />
                <span className="truncate">
                  {coverFile ? coverFile.name : "Choose cover image"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-2">
              Gallery Images (Up to 5 files)
            </label>
            <label className="flex items-center justify-center gap-2 h-16 px-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 hover:bg-zinc-100/70 text-xs font-medium text-zinc-600 cursor-pointer transition-colors">
              <ImagePlus className="size-4 text-zinc-400" />
              <span>
                {galleryFiles.length > 0
                  ? `${galleryFiles.length} image(s) selected`
                  : "Add gallery images (max 5)"}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryChange}
                className="hidden"
              />
            </label>

            {(galleryPreviews.length > 0 || existingImages.length > 0) && (
              <div className="flex flex-wrap gap-2 mt-2">
                {galleryPreviews.map((url, idx) => (
                  <div key={url} className="relative size-12">
                    <img
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="size-12 rounded-lg object-cover border border-zinc-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryFile(idx)}
                      className="absolute -top-1.5 -right-1.5 size-4 rounded-full bg-zinc-900 text-white flex items-center justify-center"
                    >
                      <X className="size-2.5" />
                    </button>
                  </div>
                ))}
                {galleryPreviews.length === 0 &&
                  existingImages.map((url, idx) => (
                    <img
                      key={url + idx}
                      src={url}
                      alt={`Current ${idx + 1}`}
                      className="size-12 rounded-lg object-cover border border-zinc-200 opacity-80"
                    />
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Flags */}
        <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-zinc-100">
          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              className="size-4 rounded text-brand-orange"
              {...form.register("isAvailable")}
            />
            Available for customer orders
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              className="size-4 rounded text-brand-orange"
              {...form.register("trackStock")}
            />
            Track stock quantity on orders
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              className="size-4 rounded text-brand-orange"
              {...form.register("new")}
            />
            Mark as New Arrival
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="rounded-xl text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {submittingLabel}
              </>
            ) : (
              <>
                <Save className="size-4" />
                {submitLabel}
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
