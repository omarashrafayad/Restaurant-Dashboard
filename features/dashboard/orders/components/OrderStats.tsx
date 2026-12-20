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
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-zinc-900">{totalCount}</span>
          <span className="text-xs text-zinc-500 block">{t("totalOrders")}</span>
        </div>
        <div className="size-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
          <ShoppingBag className="size-5" />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-amber-600">{t("active")}</span>
          <span className="text-xs text-zinc-500 block">{t("inKitchenTransit")}</span>
        </div>
        <div className="size-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
          <Clock className="size-5" />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-emerald-600">{tNav("brandName")}</span>
          <span className="text-xs text-zinc-500 block">{t("fastDispatch")}</span>
        </div>
        <div className="size-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <Truck className="size-5" />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-zinc-900">100%</span>
          <span className="text-xs text-zinc-500 block">{t("liveSync")}</span>
        </div>
        <div className="size-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
          <CheckCircle2 className="size-5" />
        </div>
      </div>
    </div>
  );
}
