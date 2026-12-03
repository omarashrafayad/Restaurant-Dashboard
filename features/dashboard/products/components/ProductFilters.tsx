"use client";

import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface ProductFilterState {
  keyword: string;
  category: string;
  brand: string;
  available: "all" | "true" | "false";
}

interface ProductFiltersProps {
  filters: ProductFilterState;
  categories?: Array<{ _id: string; nameEn?: string; name?: string }>;
  brands?: Array<{ _id: string; nameEn?: string; name?: string }>;
  onFilterChange: (updated: Partial<ProductFilterState>) => void;
  onReset: () => void;
}

export function ProductFilters({
  filters,
  categories = [],
  brands = [],
  onFilterChange,
  onReset,
}: ProductFiltersProps) {
  return (
    <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
        <Input
          placeholder="Search products by English/Arabic name or description..."
          value={filters.keyword}
          onChange={(e) => onFilterChange({ keyword: e.target.value })}
          className="pl-9 h-10 rounded-xl border-zinc-200 bg-zinc-50/50 text-xs shadow-none"
        />
      </div>

      <select
        value={filters.category}
        onChange={(e) => onFilterChange({ category: e.target.value })}
        className="h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none cursor-pointer min-w-[150px]"
      >
        <option value="all">All Categories</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.nameEn || c.name}
          </option>
        ))}
      </select>

      <select
        value={filters.brand}
        onChange={(e) => onFilterChange({ brand: e.target.value })}
        className="h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none cursor-pointer min-w-[140px]"
      >
        <option value="all">All Brands</option>
        {brands.map((b) => (
          <option key={b._id} value={b._id}>
            {b.nameEn || b.name}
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
        <option value="all">All Status</option>
        <option value="true">Available</option>
        <option value="false">Unavailable</option>
      </select>

      <Button
        variant="ghost"
        onClick={onReset}
        className="h-10 px-3 text-xs text-zinc-500 hover:text-zinc-900 rounded-xl cursor-pointer"
      >
        <RotateCcw className="size-3.5 mr-1.5" />
        Reset
      </Button>
    </div>
  );
}
