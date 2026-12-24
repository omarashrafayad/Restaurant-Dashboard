"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search, RotateCcw, ListFilter, Layers, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppSelect } from "@/components/shared/UniSelect";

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

  const statusOptions = React.useMemo(
    () => [
      { value: "all", label: t("filters.allStatuses") },
      ...STATUS_KEYS.map((key) => ({
        value: key,
        label: t(`statuses.${key}`),
      })),
    ],
    [t]
  );

  const scopeOptions = React.useMemo(
    () => [
      { value: "all", label: t("filters.allOrders") },
      { value: "active", label: t("filters.liveActive") },
      { value: "history", label: t("filters.completedHistory") },
    ],
    [t]
  );

  const hasActiveFilters =
    Boolean(filters.keyword) ||
    filters.status !== "all" ||
    filters.scope !== "all" ||
    Boolean(filters.date);

  return (
    <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-stone-200/80 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 sm:gap-3">
      {/* Search Input */}
      <div className="relative sm:col-span-2 lg:flex-1 lg:min-w-[230px]">
        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400 pointer-events-none" />
        <Input
          placeholder={t("filters.searchPlaceholder")}
          value={filters.keyword}
          onChange={(e) => onFilterChange({ keyword: e.target.value })}
          className="ps-9 h-10 rounded-xl border-stone-200/90 bg-stone-50/50 text-xs shadow-none"
        />
      </div>

      {/* Modern Status Select */}
      <AppSelect
        value={filters.status}
        onValueChange={(val) => onFilterChange({ status: val || "all" })}
        options={statusOptions}
        icon={<ListFilter className="size-3.5" />}
        className="w-full lg:w-[175px]"
      />

      {/* Modern Scope Select */}
      <AppSelect
        value={filters.scope}
        onValueChange={(val) =>
          onFilterChange({
            scope: (val || "all") as OrderFilterState["scope"],
          })
        }
        options={scopeOptions}
        icon={<Layers className="size-3.5" />}
        className="w-full lg:w-[180px]"
      />

      {/* Date Picker */}
      <div className="relative w-full lg:w-[165px]">
        <Calendar className="absolute start-3 top-1/2 -translate-y-1/2 size-3.5 text-stone-400 pointer-events-none" />
        <Input
          type="date"
          value={filters.date}
          onChange={(e) => onFilterChange({ date: e.target.value })}
          className="ps-8.5 w-full h-10 rounded-xl border-stone-200/90 bg-white text-xs shadow-2xs"
        />
      </div>

      {/* Reset button */}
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
