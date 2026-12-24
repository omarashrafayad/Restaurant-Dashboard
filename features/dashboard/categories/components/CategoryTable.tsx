"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import UniTable, { UniTableColumn, ProductCell } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { ApiCategory } from "../types/category.types";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Tags } from "lucide-react";
import { useDeleteCategory } from "../hooks/useCategories";
import { pickLocalized } from "@/i18n/config";

interface CategoryTableProps {
  data: ApiCategory[];
  onEdit: (category: ApiCategory) => void;
}

export function CategoryTable({ data, onEdit }: CategoryTableProps) {
  const locale = useLocale();
  const t = useTranslations("categories");
  const tCommon = useTranslations("common");
  const deleteMutation = useDeleteCategory();

  const handleDelete = React.useCallback(
    (c: ApiCategory) => {
      const label = pickLocalized(
        locale,
        c.nameEn || c.name,
        c.nameAr,
        "Category"
      );
      if (confirm(t("table.deleteConfirm", { name: label }))) {
        deleteMutation.mutate(c._id);
      }
    },
    [deleteMutation, locale, t]
  );

  const columns = React.useMemo<UniTableColumn<ApiCategory>[]>(
    () => [
      {
        id: "name",
        header: t("table.name"),
        cell: (_, c) => {
          const primary = pickLocalized(
            locale,
            c.nameEn || c.name,
            c.nameAr,
            "Category"
          );
          const secondary = locale === "ar" ? c.nameEn || c.name : c.nameAr;
          return (
            <ProductCell
              image={c.image}
              title={primary}
              subtitle={
                secondary && secondary !== primary
                  ? secondary
                  : `ID: ${c._id.slice(-6)}`
              }
            />
          );
        },
      },
      {
        id: "created",
        header: t("table.createdAt"),
        cell: (_, c) => (
          <span className="text-xs text-stone-500">
            {c.createdAt
              ? new Date(c.createdAt).toLocaleDateString(
                  locale === "ar" ? "ar-EG" : undefined
                )
              : tCommon("active")}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        className: "w-24 text-end",
        cell: (_, c) => (
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(c)}
              className="size-8 rounded-lg text-stone-500 hover:text-primary hover:bg-primary/[0.07] cursor-pointer"
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(c)}
              disabled={deleteMutation.isPending}
              className="size-8 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ),
      },
    ],
    [deleteMutation.isPending, handleDelete, locale, onEdit, t, tCommon]
  );

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        itemLabel={t("itemLabel")}
        emptyMessage={
          <EmptyState
            icon={Tags}
            title={t("table.emptyTitle")}
            description={t("table.emptyDescription")}
          />
        }
      />
    </div>
  );
}
