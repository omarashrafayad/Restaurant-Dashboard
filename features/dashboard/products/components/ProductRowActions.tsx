"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Pencil, Trash2, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeleteProduct, useUpdateProduct } from "../hooks/useProducts";
import { ApiProduct } from "../types/product.types";
import { pickLocalized } from "@/i18n/config";

export function ProductRowActions({ product }: { product: ApiProduct }) {
  const locale = useLocale();
  const t = useTranslations("products.table");
  const tCommon = useTranslations("common");
  const deleteMutation = useDeleteProduct();
  const updateMutation = useUpdateProduct();

  const handleToggleAvailable = () => {
    updateMutation.mutate({
      id: product._id,
      data: { isAvailable: !(product.isAvailable !== false) },
    });
  };

  const handleDelete = () => {
    const label = pickLocalized(
      locale,
      product.nameEn || product.title,
      product.nameAr || product.titleAr,
      "this product"
    );
    if (confirm(t("deleteConfirm", { name: label }))) {
      deleteMutation.mutate(product._id);
    }
  };

  const isAvailable = product.isAvailable !== false;

  return (
    <div className="flex items-center gap-1 justify-end">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleToggleAvailable}
        className={`size-8 rounded-lg ${
          isAvailable
            ? "text-emerald-600 hover:bg-emerald-50"
            : "text-stone-400 hover:bg-stone-100"
        } cursor-pointer`}
        title={isAvailable ? t("pauseDish") : t("activateDish")}
      >
        <Power className="size-4" />
      </Button>

      <Link href={`/products/${product._id}/edit`}>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-lg text-stone-500 hover:text-primary hover:bg-primary/[0.07] cursor-pointer"
          title={t("editProduct")}
        >
          <Pencil className="size-4" />
        </Button>
      </Link>

      <Button
        variant="ghost"
        size="icon"
        onClick={handleDelete}
        disabled={deleteMutation.isPending}
        className="size-8 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
        title={tCommon("delete")}
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}
