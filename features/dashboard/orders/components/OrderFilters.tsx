"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface OrderFilterState {
  keyword: string;
  status: string;
  scope: "all" | "active" | "history";
  date: string;
}

interface OrderFiltersProps {
  filters: OrderFilterState;
  onFilterChange: (updated: Partial<OrderFilterState>) => void;
  onReset: () => void;
}

const STATUS_KEYS = [
  "pending",
  "accepted",
  "preparing",
  "on_the_way",
  "delivered",
  "rejected",
  "cancelled",
] as const;

export function OrderFilters({
  filters,
  onFilterChange,
  onReset,
}: OrderFiltersProps) {
  const t = useTranslations("orders");
  const tCommon = useTranslations("common");

  return (
    <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex flex-wrap items-center gap-3">
      {/* Search Input */}
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
        <Input
          placeholder={t("filters.searchPlaceholder")}
          value={filters.keyword}
          onChange={(e) => onFilterChange({ keyword: e.target.value })}
          className="ps-9 h-10 rounded-xl border-zinc-200 bg-zinc-50/50 text-xs shadow-none"
        />
      </div>

      {/* Status Selector */}
      <select
        value={filters.status}
        onChange={(e) => onFilterChange({ status: e.target.value })}
        className="h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none cursor-pointer"
      >
        <option value="all">{t("filters.allStatuses")}</option>
        {STATUS_KEYS.map((key) => (
          <option key={key} value={key}>
            {t(`statuses.${key}`)}
          </option>
        ))}
      </select>

      {/* Scope Selector */}
      <select
        value={filters.scope}
        onChange={(e) => onFilterChange({ scope: e.target.value as any })}
        className="h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 outline-none cursor-pointer"
      >
        <option value="all">{t("filters.allOrders")}</option>
        <option value="active">{t("filters.liveActive")}</option>
        <option value="history">{t("filters.completedHistory")}</option>
      </select>

      {/* Date Picker */}
      <Input
        type="date"
        value={filters.date}
        onChange={(e) => onFilterChange({ date: e.target.value })}
        className="w-40 h-10 rounded-xl border-zinc-200 bg-white text-xs shadow-none"
      />

      {/* Reset button */}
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
