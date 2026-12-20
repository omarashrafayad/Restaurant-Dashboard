"use client";

import * as React from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, Save, Upload, X, ImagePlus, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { UniSelect } from "@/components/shared/UniSelect";
import { createProductSchema, CreateProductFormData } from "../schema/product.schema";
import { ApiProduct } from "../types/product.types";
import { useCategories } from "@/features/dashboard/categories/hooks/useCategories";
import { useAddons } from "@/features/dashboard/addons/hooks/useAddons";
import { pickLocalized } from "@/i18n/config";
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
  const locale = useLocale();
  const t = useTranslations("products.form");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const { data: categoriesRes, isLoading: isCategoriesLoading } = useCategories();
  const { data: addonsRes, isLoading: isAddonsLoading } = useAddons({
    limit: 100,
    sort: "price",
  });
  const categories = categoriesRes?.items || [];
  const addons = addonsRes?.items || [];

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
      addons: (initialProduct?.addons || []).map(getRefId).filter(Boolean),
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
      addons: (initialProduct.addons || []).map(getRefId).filter(Boolean),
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

  const selectedAddons = useWatch({ control: form.control, name: "addons" }) || [];

  const toggleAddon = (addonId: string) => {
    const current = form.getValues("addons") || [];
    const next = current.includes(addonId)
      ? current.filter((id) => id !== addonId)
      : [...current, addonId];
    form.setValue("addons", next);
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

    const linkedAddons = data.addons || [];
    if (linkedAddons.length > 0 || isEditing) {
      fd.append("addons", JSON.stringify(linkedAddons));
    }

    fd.append("isAvailable", String(data.isAvailable ?? true));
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
    label: pickLocalized(locale, c.nameEn || c.name, c.nameAr, "Category"),
    value: c._id,
  }));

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
            label={t("nameEn")}
            placeholder={t("nameEnPlaceholder")}
            required
          />
          <UniInput
            control={form.control}
            name="nameAr"
            label={t("nameAr")}
            placeholder={t("nameArPlaceholder")}
          />
        </div>

        {/* Category & Pricing */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UniSelect
            control={form.control}
            name="category"
            label={t("category")}
            placeholder={t("categoryPlaceholder")}
            options={categoryOptions}
            isLoading={isCategoriesLoading}
            required
          />

          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              {t("regularPrice")}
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
              {t("discountPrice")}
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder={t("discountPricePlaceholder")}
              className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs outline-none"
              {...form.register("priceAfterDiscount")}
            />
            {form.formState.errors.priceAfterDiscount && (
              <span className="text-xs text-red-500 mt-1 block">
                {form.formState.errors.priceAfterDiscount.message}
              </span>
            )}
          </div>
        </div>

        {/* Addons / Extras */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-zinc-700 flex items-center gap-1.5">
              <PlusCircle className="size-3.5 text-brand-orange" />
              {t("addonsLabel")}
            </label>
            <Link
              href="/addons"
              className="text-[11px] font-semibold text-brand-orange hover:underline"
            >
              {t("manageAddons")}
            </Link>
          </div>
          {isAddonsLoading ? (
            <span className="text-xs text-zinc-400">{t("loadingAddons")}</span>
          ) : addons.length === 0 ? (
            <span className="text-xs text-zinc-400">{t("noAddonsYet")}</span>
          ) : (
            <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-zinc-200/80 bg-zinc-50/40">
              {addons.map((addon) => {
                const checked = selectedAddons.includes(addon._id);
                return (
                  <button
                    key={addon._id}
                    type="button"
                    onClick={() => toggleAddon(addon._id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                      checked
                        ? "bg-amber-50 border-brand-orange text-amber-900 font-semibold"
                        : "bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    <span>{pickLocalized(locale, addon.nameEn, addon.nameAr)}</span>
                    <span className="text-[11px] opacity-75">
                      +{addon.price} {currency}
                    </span>
                    {!addon.isAvailable && (
                      <span className="text-[10px] text-zinc-400">{t("hiddenTag")}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Descriptions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              {t("descEn")}
            </label>
            <textarea
              rows={3}
              placeholder={t("descEnPlaceholder")}
              className="w-full p-3 rounded-xl border border-zinc-200 text-xs outline-none resize-none"
              {...form.register("descriptionEn")}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">
              {t("descAr")}
            </label>
            <textarea
              rows={3}
              placeholder={t("descArPlaceholder")}
              className="w-full p-3 rounded-xl border border-zinc-200 text-xs outline-none resize-none"
              {...form.register("descriptionAr")}
            />
          </div>
        </div>

        {/* Variants / Colors */}
        <UniInput
          control={form.control}
          name="colorsText"
          label={t("variantsLabel")}
          placeholder={t("variantsPlaceholder")}
        />

        {/* Cover Image & Gallery Upload (FormData) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-zinc-100">
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-2">
              {t("coverImage")}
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
                  {coverFile ? coverFile.name : t("chooseCover")}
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
              {t("galleryImages")}
            </label>
            <label className="flex items-center justify-center gap-2 h-16 px-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 hover:bg-zinc-100/70 text-xs font-medium text-zinc-600 cursor-pointer transition-colors">
              <ImagePlus className="size-4 text-zinc-400" />
              <span>
                {galleryFiles.length > 0
                  ? t("imagesSelected", { count: galleryFiles.length })
                  : t("addGalleryImages")}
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
                      className="absolute -top-1.5 -end-1.5 size-4 rounded-full bg-zinc-900 text-white flex items-center justify-center"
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
            {t("availableFlag")}
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              className="size-4 rounded text-brand-orange"
              {...form.register("new")}
            />
            {t("newFlag")}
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
            {tCommon("cancel")}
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
