"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { categorySchema, CategoryFormData } from "../schema/category.schema";
import { useCreateCategory, useUpdateCategory } from "../hooks/useCategories";
import { ApiCategory } from "../types/category.types";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { X, Loader2, Upload } from "lucide-react";
import { pickLocalized } from "@/i18n/config";
import { resolveImageUrl } from "@/lib/utils";

interface CategoryDialogProps {
  category?: ApiCategory | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CategoryDialog({ category, isOpen, onClose }: CategoryDialogProps) {
  const isEditing = !!category;
  const locale = useLocale();
  const t = useTranslations("categories.dialog");
  const tCommon = useTranslations("common");
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | undefined>(undefined);

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      nameEn: "",
      nameAr: "",
    },
  });

  React.useEffect(() => {
    setImageFile(null);
    if (category) {
      form.reset({
        nameEn: category.nameEn || category.name || "",
        nameAr: category.nameAr || "",
      });
      setPreviewUrl(resolveImageUrl(category.image));
    } else {
      form.reset({ nameEn: "", nameAr: "" });
      setPreviewUrl(undefined);
    }
  }, [category, form, isOpen]);

  React.useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const onSubmit = (data: CategoryFormData) => {
    const formData = new FormData();
    formData.append("nameEn", data.nameEn.trim());
    if (data.nameAr && data.nameAr.trim()) {
      formData.append("nameAr", data.nameAr.trim());
    }
    if (imageFile) {
      formData.append("image", imageFile);
    }

    if (isEditing && category) {
      updateMutation.mutate(
        { id: category._id, data: formData },
        { onSuccess: () => onClose() }
      );
    } else {
      createMutation.mutate(formData, { onSuccess: () => onClose() });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
          <h3 className="text-base font-bold text-zinc-900">
            {isEditing
              ? t("editTitle", {
                  name: pickLocalized(
                    locale,
                    category.nameEn || category.name,
                    category.nameAr,
                    "Category"
                  ),
                })
              : t("createTitle")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg"
          >
            <X className="size-4" />
          </button>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
                {t("image")}
              </label>
              <div className="flex items-center gap-3">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Category preview"
                    className="size-14 rounded-xl object-cover border border-zinc-200 shrink-0"
                  />
                )}
                <label className="flex-1 flex items-center justify-center gap-2 h-11 px-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 hover:bg-zinc-100/70 text-xs font-medium text-zinc-600 cursor-pointer transition-colors">
                  <Upload className="size-4 text-zinc-400" />
                  <span>{imageFile ? imageFile.name : t("uploadImage")}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-zinc-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="rounded-xl"
              >
                {tCommon("cancel")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending}
                className="bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin me-1.5" />
                    {tCommon("saving")}
                  </>
                ) : (
                  t("saveCategory")
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
