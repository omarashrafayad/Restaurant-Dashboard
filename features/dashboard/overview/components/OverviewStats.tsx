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
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      dotColor: "bg-amber-500",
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
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      dotColor: "bg-emerald-500",
      badge: t("badgeRealtime"),
    },
    {
      title: t("pendingInKitchen"),
      value: pendingOrders.toString(),
      period: t("awaitingConfirmation"),
      icon: Clock,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      dotColor: "bg-rose-500",
      badge: t("badgeActionRequired"),
    },
    {
      title: t("lifetimeRevenue"),
      value: `${lifetimeSales.toLocaleString()} ${currency}`,
      period: t("totalOrdersCount", { count: summary?.lifetime?.ordersCount ?? 0 }),
      icon: TrendingUp,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      dotColor: "bg-blue-500",
      badge: t("badgeOverall"),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.title}
            className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between">
              <div
                className={cn(
                  "size-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105",
                  stat.iconBg,
                  stat.iconColor
                )}
              >
                <Icon className="size-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className={cn("size-2 rounded-full", stat.dotColor)} />
                <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                  {stat.badge}
                </span>
              </div>
            </div>

            <div className="mt-4 mb-2">
              <span className="text-3xl font-extrabold text-zinc-900 tracking-tight block">
                {stat.value}
              </span>
              <span className="text-xs font-medium text-zinc-500 mt-1 block">
                {stat.title}
              </span>
            </div>

            <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
              <span>{stat.period}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
