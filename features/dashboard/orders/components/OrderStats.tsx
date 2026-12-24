"use client";

import { useTranslations } from "next-intl";
import { ShoppingBag, Clock, CheckCircle2, Truck } from "lucide-react";

interface OrderStatsProps {
  totalCount: number;
}

export function OrderStats({ totalCount }: OrderStatsProps) {
  const t = useTranslations("orders.stats");
  const tNav = useTranslations("nav");

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xl sm:text-2xl font-extrabold text-stone-900 block truncate">
            {totalCount}
          </span>
          <span className="text-xs text-stone-500 block truncate">
            {t("totalOrders")}
          </span>
        </div>
        <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <ShoppingBag className="size-5" />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xl sm:text-2xl font-extrabold text-primary block truncate">
            {t("active")}
          </span>
          <span className="text-xs text-stone-500 block truncate">
            {t("inKitchenTransit")}
          </span>
        </div>
        <div className="size-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
          <Clock className="size-5" />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xl sm:text-2xl font-extrabold text-emerald-700 block truncate">
            {tNav("brandName")}
          </span>
          <span className="text-xs text-stone-500 block truncate">
            {t("fastDispatch")}
          </span>
        </div>
        <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Truck className="size-5" />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xl sm:text-2xl font-extrabold text-stone-900 block truncate">
            100%
          </span>
          <span className="text-xs text-stone-500 block truncate">
            {t("liveSync")}
          </span>
        </div>
        <div className="size-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="size-5" />
        </div>
      </div>
    </div>
  );
}
