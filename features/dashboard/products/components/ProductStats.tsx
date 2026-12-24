"use client";

import { useTranslations } from "next-intl";
import { UtensilsCrossed, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductStatsProps {
  totalCount: number;
  onAddProduct: () => void;
}

export function ProductStats({ totalCount, onAddProduct }: ProductStatsProps) {
  const t = useTranslations("products");

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 sm:p-5 bg-white rounded-2xl border border-stone-200/80 shadow-2xs">
      <div className="flex items-center gap-3.5 sm:gap-4">
        <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <UtensilsCrossed className="size-6" />
        </div>
        <div>
          <span className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight block">
            {t("menuItemsCount", { count: totalCount })}
          </span>
          <span className="text-xs text-stone-500">{t("menuItemsDesc")}</span>
        </div>
      </div>

      <Button
        onClick={onAddProduct}
        className="h-10 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-semibold gap-2 shadow-sm shadow-primary/20 cursor-pointer"
      >
        <Plus className="size-4 stroke-[2.5]" />
        {t("addNewDish")}
      </Button>
    </div>
  );
}
