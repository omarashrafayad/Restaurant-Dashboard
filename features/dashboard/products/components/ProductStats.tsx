"use client";

import { UtensilsCrossed, Plus, CheckCircle, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductStatsProps {
  totalCount: number;
  onAddProduct: () => void;
}

export function ProductStats({ totalCount, onAddProduct }: ProductStatsProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs">
      <div className="flex items-center gap-4">
        <div className="size-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <UtensilsCrossed className="size-6" />
        </div>
        <div>
          <span className="text-2xl font-bold text-zinc-900 tracking-tight block">
            {totalCount} Menu Items
          </span>
          <span className="text-xs text-zinc-500">
            Dishes, combos, sides and beverages in Take Five catalog
          </span>
        </div>
      </div>

      <Button
        onClick={onAddProduct}
        className="h-10 px-4 bg-brand-orange hover:bg-brand-orange/90 text-white rounded-xl text-xs font-semibold gap-2 shadow-2xs cursor-pointer"
      >
        <Plus className="size-4 stroke-[2.5]" />
        Add New Dish
      </Button>
    </div>
  );
}
