"use client";

import * as React from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import {
  Loader2,
  Save,
  Upload,
  X,
  ImagePlus,
  PlusCircle,
  UtensilsCrossed,
  Tags,
  Sparkles,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { UniSelect } from "@/components/shared/UniSelect";
import {
  createProductSchema,
  CreateProductFormData,
} from "../schema/product.schema";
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

  const { data: categoriesRes, isLoading: isCategoriesLoading } =
    useCategories();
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
      descriptionEn:
        initialProduct?.descriptionEn || initialProduct?.description || "",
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
      descriptionEn:
        initialProduct.descriptionEn || initialProduct.description || "",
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

  const selectedAddons =
    useWatch({ control: form.control, name: "addons" }) || [];
  const isAvailableVal =
    useWatch({ control: form.control, name: "isAvailable" }) ?? true;
  const isNewVal = useWatch({ control: form.control, name: "new" }) ?? false;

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
    if (data.nameAr && data.nameAr.trim())
      fd.append("nameAr", data.nameAr.trim());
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
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start"
      >
        {/* Main Column: Basic Details, Pricing & Addons */}
        <div className="xl:col-span-8 space-y-5 sm:space-y-6">
          {/* Card 1: Dish Names & Descriptions */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
              <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <UtensilsCrossed className="size-4.5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-stone-900">
                  {t("nameEn").replace("*", "").trim()} /{" "}
                  {t("nameAr")}
                </h2>
              </div>
            </div>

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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  {t("descEn")}
                </label>
                <textarea
                  rows={4}
                  placeholder={t("descEnPlaceholder")}
                  className="w-full p-3.5 rounded-xl border border-stone-200/90 bg-white text-sm outline-none resize-none hover:border-stone-300 focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  {...form.register("descriptionEn")}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  {t("descAr")}
                </label>
                <textarea
                  rows={4}
                  placeholder={t("descArPlaceholder")}
                  className="w-full p-3.5 rounded-xl border border-stone-200/90 bg-white text-sm outline-none resize-none hover:border-stone-300 focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  {...form.register("descriptionAr")}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Category, Pricing & Variants */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
              <div className="size-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Tags className="size-4.5" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-stone-900">
                {t("category")} &bull; {t("regularPrice").replace("*", "").trim()}
              </h2>
            </div>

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

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  {t("regularPrice")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="w-full h-10.5 px-3.5 rounded-xl border border-stone-200/90 bg-white text-sm outline-none hover:border-stone-300 focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  {...form.register("price")}
                />
                {form.formState.errors.price && (
                  <span className="text-xs text-red-500 mt-1 block">
                    {form.formState.errors.price.message}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  {t("discountPrice")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder={t("discountPricePlaceholder")}
                  className="w-full h-10.5 px-3.5 rounded-xl border border-stone-200/90 bg-white text-sm outline-none hover:border-stone-300 focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  {...form.register("priceAfterDiscount")}
                />
                {form.formState.errors.priceAfterDiscount && (
                  <span className="text-xs text-red-500 mt-1 block">
                    {form.formState.errors.priceAfterDiscount.message}
                  </span>
                )}
              </div>
            </div>

            <UniInput
              control={form.control}
              name="colorsText"
              label={t("variantsLabel")}
              placeholder={t("variantsPlaceholder")}
            />
          </div>

          {/* Card 3: Addons / Extras */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <PlusCircle className="size-4.5" />
                </div>
                <h2 className="text-sm sm:text-base font-bold text-stone-900">
                  {t("addonsLabel")}
                </h2>
              </div>
              <Link
                href="/addons"
                className="text-xs font-semibold text-primary hover:underline shrink-0"
              >
                {t("manageAddons")}
              </Link>
            </div>

            {isAddonsLoading ? (
              <span className="text-xs text-stone-400">
                {t("loadingAddons")}
              </span>
            ) : addons.length === 0 ? (
              <span className="text-xs text-stone-400">{t("noAddonsYet")}</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {addons.map((addon) => {
                  const checked = selectedAddons.includes(addon._id);
                  return (
                    <button
                      key={addon._id}
                      type="button"
                      onClick={() => toggleAddon(addon._id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-2 ${
                        checked
                          ? "bg-primary/10 border-primary text-primary font-bold shadow-2xs ring-2 ring-primary/10"
                          : "bg-stone-50/70 border-stone-200 text-stone-600 hover:bg-stone-100 hover:border-stone-300"
                      }`}
                    >
                      <span>
                        {pickLocalized(locale, addon.nameEn, addon.nameAr)}
                      </span>
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded-md ${
                          checked
                            ? "bg-primary text-white"
                            : "bg-white text-stone-500 border border-stone-200/70"
                        }`}
                      >
                        +{addon.price} {currency}
                      </span>
                      {!addon.isAvailable && (
                        <span className="text-[10px] text-stone-400">
                          {t("hiddenTag")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Side Column: Media, Visibility & Save Actions */}
        <div className="xl:col-span-4 space-y-5 sm:space-y-6 xl:sticky xl:top-24">
          {/* Media Card */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
              <div className="size-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                <ImageIcon className="size-4.5" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-stone-900">
                {t("coverImage")}
              </h2>
            </div>

            {/* Cover Image Drop Area */}
            <div className="space-y-3">
              {coverPreview && (
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-stone-200 bg-stone-50">
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <label className="w-full flex flex-col items-center justify-center gap-1.5 py-5 px-4 rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50/50 hover:bg-primary/[0.04] hover:border-primary/40 text-xs font-semibold text-stone-600 cursor-pointer transition-all text-center">
                <Upload className="size-5 text-primary" />
                <span className="truncate max-w-full">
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

            {/* Gallery Images */}
            <div className="space-y-2.5 pt-3 border-t border-stone-100">
              <label className="text-xs font-semibold text-stone-700 block">
                {t("galleryImages")}
              </label>
              <label className="flex items-center justify-center gap-2 h-12 px-4 rounded-xl border border-dashed border-stone-300 bg-stone-50/60 hover:bg-primary/[0.04] hover:border-primary/40 text-xs font-medium text-stone-600 cursor-pointer transition-all">
                <ImagePlus className="size-4 text-primary shrink-0" />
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
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {galleryPreviews.map((url, idx) => (
                    <div key={url} className="relative aspect-square">
                      <img
                        src={url}
                        alt={`Gallery ${idx + 1}`}
                        className="w-full h-full rounded-xl object-cover border border-stone-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeGalleryFile(idx)}
                        className="absolute -top-1.5 -end-1.5 size-5 rounded-full bg-stone-900 text-white flex items-center justify-center cursor-pointer shadow-sm"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                  {galleryPreviews.length === 0 &&
                    existingImages.map((url, idx) => (
                      <img
                        key={url + idx}
                        src={url}
                        alt={`Current ${idx + 1}`}
                        className="aspect-square w-full rounded-xl object-cover border border-stone-200 opacity-85"
                      />
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Availability & Publishing Card */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
              <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles className="size-4.5" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-stone-900">
                {tCommon("status")}
              </h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stone-50/80 border border-stone-100">
                <span className="text-xs font-semibold text-stone-700">
                  {t("availableFlag")}
                </span>
                <Switch
                  checked={isAvailableVal}
                  onCheckedChange={(v) => form.setValue("isAvailable", v)}
                />
              </div>

              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stone-50/80 border border-stone-100">
                <span className="text-xs font-semibold text-stone-700">
                  {t("newFlag")}
                </span>
                <Switch
                  checked={isNewVal}
                  onCheckedChange={(v) => form.setValue("new", v)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-3 border-t border-stone-100">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-semibold gap-2 shadow-sm shadow-primary/20 cursor-pointer"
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
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="w-full h-10 rounded-xl text-xs"
              >
                {tCommon("cancel")}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
