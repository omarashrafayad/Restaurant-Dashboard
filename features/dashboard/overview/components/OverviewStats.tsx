"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { DollarSign, ShoppingBag, Clock, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReportsSummaryResponse } from "../types/overview.types";

interface OverviewStatsProps {
  summary?: ReportsSummaryResponse;
}

export function OverviewStats({ summary }: OverviewStatsProps) {
  const t = useTranslations("overview");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const todaySales = summary?.today?.grossSales ?? 0;
  const todayOrders = summary?.today?.ordersCount ?? 0;
  const pendingOrders = summary?.today?.pendingOrders ?? 0;
  const lifetimeSales = summary?.lifetime?.grossSales ?? 0;

  const stats = [
    {
      title: t("todayRevenue"),
      value: `${todaySales.toLocaleString()} ${currency}`,
      period: t("validSaleOrders", { count: summary?.today?.salesOrders ?? 0 }),
      icon: DollarSign,
      iconBg: "bg-primary/10 text-primary",
      accentBar: "from-primary to-rose-700",
      dotColor: "bg-primary",
      badge: t("badgeToday"),
    },
    {
      title: t("todayOrders"),
      value: todayOrders.toString(),
      period: t("deliveredAndActive", {
        delivered: summary?.today?.deliveredOrders ?? 0,
        active: summary?.today?.activeOrders ?? 0,
      }),
      icon: ShoppingBag,
      iconBg: "bg-emerald-50 text-emerald-700",
      accentBar: "from-emerald-500 to-teal-600",
      dotColor: "bg-emerald-500",
      badge: t("badgeRealtime"),
    },
    {
      title: t("pendingInKitchen"),
      value: pendingOrders.toString(),
      period: t("awaitingConfirmation"),
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-700",
      accentBar: "from-brand-gold to-amber-500",
      dotColor: "bg-brand-gold",
      badge: t("badgeActionRequired"),
    },
    {
      title: t("lifetimeRevenue"),
      value: `${lifetimeSales.toLocaleString()} ${currency}`,
      period: t("totalOrdersCount", {
        count: summary?.lifetime?.ordersCount ?? 0,
      }),
      icon: TrendingUp,
      iconBg: "bg-sky-50 text-sky-700",
      accentBar: "from-sky-500 to-blue-600",
      dotColor: "bg-sky-500",
      badge: t("badgeOverall"),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.title}
            className="relative overflow-hidden p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs hover:shadow-md hover:border-stone-300/80 transition-all duration-200 flex flex-col justify-between group"
          >
            <div
              className={cn(
                "absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-90",
                stat.accentBar
              )}
            />

            <div className="flex items-center justify-between gap-2">
              <div
                className={cn(
                  "size-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shrink-0",
                  stat.iconBg
                )}
              >
                <Icon className="size-5" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-50 border border-stone-200/60">
                <span className={cn("size-1.5 rounded-full", stat.dotColor)} />
                <span className="text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                  {stat.badge}
                </span>
              </div>
            </div>

            <div className="mt-4 mb-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight block truncate">
                {stat.value}
              </span>
              <span className="text-xs font-semibold text-stone-500 mt-1 block">
                {stat.title}
              </span>
            </div>

            <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400 font-medium">
              <span className="truncate">{stat.period}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
