"use client";

import { useLocale, useTranslations } from "next-intl";
import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { pickLocalized } from "@/i18n/config";

export interface ProductFilterState {
  keyword: string;
  category: string;
  available: "all" | "true" | "false";
}

interface ProductFiltersProps {
  filters: ProductFilterState;
  categories?: Array<{ _id: string; nameEn?: string; nameAr?: string; name?: string }>;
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

  return (
    <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
        <Input
          placeholder={t("searchPlaceholder")}
          value={filters.keyword}
          onChange={(e) => onFilterChange({ keyword: e.target.value })}
          className="ps-9 h-10 rounded-xl border-zinc-200 bg-zinc-50/50 text-xs shadow-none"
        />
      </div>

      <select
        value={filters.category}
        onChange={(e) => onFilterChange({ category: e.target.value })}
        className="h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none cursor-pointer min-w-[150px]"
      >
        <option value="all">{t("allCategories")}</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {pickLocalized(locale, c.nameEn || c.name, c.nameAr, "Category")}
          </option>
        ))}
      </select>

      <select
        value={filters.available}
        onChange={(e) =>
          onFilterChange({ available: e.target.value as ProductFilterState["available"] })
        }
        className="h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none cursor-pointer min-w-[130px]"
      >
        <option value="all">{t("allStatus")}</option>
        <option value="true">{tCommon("available")}</option>
        <option value="false">{tCommon("unavailable")}</option>
      </select>

      <Button
        variant="ghost"
        onClick={onReset}
        className="h-10 px-3 text-xs text-zinc-500 hover:text-zinc-900 rounded-xl cursor-pointer gap-1.5"
      >
        <RotateCcw className="size-3.5" />
        {tCommon("reset")}
      </Button>
    </div>
  );
}
