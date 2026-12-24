"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { categorySchema, CategoryFormData } from "../schema/category.schema";
import { useCreateCategory, useUpdateCategory } from "../hooks/useCategories";
import { ApiCategory } from "../types/category.types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { UniInput } from "@/components/shared/UniInput";
import { Loader2, Upload, Tags } from "lucide-react";
import { pickLocalized } from "@/i18n/config";
import { resolveImageUrl } from "@/lib/utils";

interface CategoryDialogProps {
  category?: ApiCategory | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CategoryDialog({
  category,
  isOpen,
  onClose,
}: CategoryDialogProps) {
  const isEditing = !!category;
  const locale = useLocale();
  const t = useTranslations("categories.dialog");
  const tCommon = useTranslations("common");
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | undefined>(
    undefined
  );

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
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()} size="md">
      <DialogContent onClose={onClose}>
        <DialogHeader icon={<Tags className="size-5" />}>
          <DialogTitle>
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
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col flex-1 min-h-0"
          >
            <DialogBody>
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
                <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                  {t("image")}
                </label>
                <div className="flex items-center gap-3">
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Category preview"
                      className="size-14 rounded-xl object-cover border border-stone-200 shrink-0"
                    />
                  )}
                  <label className="flex-1 flex items-center justify-center gap-2 h-12 px-3 rounded-xl border border-dashed border-stone-300 bg-stone-50/60 hover:bg-primary/[0.04] hover:border-primary/40 text-xs font-medium text-stone-600 cursor-pointer transition-all min-w-0">
                    <Upload className="size-4 text-primary shrink-0" />
                    <span className="truncate">
                      {imageFile ? imageFile.name : t("uploadImage")}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                {tCommon("cancel")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending}
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white"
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
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
