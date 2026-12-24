"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search, RotateCcw, Tags, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppSelect } from "@/components/shared/UniSelect";
import { pickLocalized } from "@/i18n/config";

export interface ProductFilterState {
  keyword: string;
  category: string;
  available: "all" | "true" | "false";
}

interface ProductFiltersProps {
  filters: ProductFilterState;
  categories?: Array<{
    _id: string;
    nameEn?: string;
    nameAr?: string;
    name?: string;
  }>;
  onFilterChange: (updated: Partial<ProductFilterState>) => void;
  onReset: () => void;
}

export function ProductFilters({
  filters,
  categories = [],
  onFilterChange,
  onReset,
}: ProductFiltersProps) {
  const locale = useLocale();
  const t = useTranslations("products.filters");
  const tCommon = useTranslations("common");

  const categoryOptions = React.useMemo(
    () => [
      { value: "all", label: t("allCategories") },
      ...categories.map((c) => ({
        value: c._id,
        label: pickLocalized(locale, c.nameEn || c.name, c.nameAr, "Category"),
      })),
    ],
    [categories, locale, t]
  );

  const statusOptions = React.useMemo(
    () => [
      { value: "all", label: t("allStatus") },
      { value: "true", label: tCommon("available") },
      { value: "false", label: tCommon("unavailable") },
    ],
    [t, tCommon]
  );

  const hasActiveFilters =
    Boolean(filters.keyword) ||
    filters.category !== "all" ||
    filters.available !== "all";

  return (
    <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-stone-200/80 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 sm:gap-3">
      <div className="relative sm:col-span-2 lg:flex-1 lg:min-w-[230px]">
        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400 pointer-events-none" />
        <Input
          placeholder={t("searchPlaceholder")}
          value={filters.keyword}
          onChange={(e) => onFilterChange({ keyword: e.target.value })}
          className="ps-9 h-10 rounded-xl border-stone-200/90 bg-stone-50/50 text-xs shadow-none"
        />
      </div>

      <AppSelect
        value={filters.category}
        onValueChange={(val) => onFilterChange({ category: val || "all" })}
        options={categoryOptions}
        icon={<Tags className="size-3.5" />}
        className="w-full lg:w-[190px]"
      />

      <AppSelect
        value={filters.available}
        onValueChange={(val) =>
          onFilterChange({
            available: (val || "all") as ProductFilterState["available"],
          })
        }
        options={statusOptions}
        icon={<CheckCircle2 className="size-3.5" />}
        className="w-full lg:w-[165px]"
      />

      <Button
        variant="ghost"
        onClick={onReset}
        disabled={!hasActiveFilters}
        className="h-10 px-3 text-xs text-stone-500 hover:text-primary hover:bg-primary/[0.06] rounded-xl cursor-pointer gap-1.5"
      >
        <RotateCcw className="size-3.5" />
        {tCommon("reset")}
      </Button>
    </div>
  );
}
