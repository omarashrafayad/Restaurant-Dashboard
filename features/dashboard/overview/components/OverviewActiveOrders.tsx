"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Clock,
  ChevronRight,
  CheckCircle2,
  Truck,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ActiveOrderSummary } from "../types/overview.types";

interface OverviewActiveOrdersProps {
  orders?: ActiveOrderSummary[];
  isLoading?: boolean;
}

const statusConfig: Record<string, { bg: string; text: string; icon: any }> = {
  pending: {
    bg: "bg-amber-50 border-amber-200/80",
    text: "text-amber-800",
    icon: Clock,
  },
  accepted: {
    bg: "bg-sky-50 border-sky-200/80",
    text: "text-sky-700",
    icon: CheckCircle2,
  },
  preparing: {
    bg: "bg-purple-50 border-purple-200/80",
    text: "text-purple-700",
    icon: Clock,
  },
  on_the_way: {
    bg: "bg-indigo-50 border-indigo-200/80",
    text: "text-indigo-700",
    icon: Truck,
  },
};

export function OverviewActiveOrders({
  orders = [],
  isLoading,
}: OverviewActiveOrdersProps) {
  const t = useTranslations("overview");
  const tOrders = useTranslations("orders");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const getStatusLabel = (status: string) => {
    const known = [
      "pending",
      "accepted",
      "preparing",
      "on_the_way",
      "delivered",
      "rejected",
      "cancelled",
    ];
    return known.includes(status)
      ? tOrders(`statuses.${status}` as any)
      : status;
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs">
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-stone-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="relative flex size-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/60 opacity-75" />
            <span className="relative inline-flex rounded-full size-2.5 bg-primary" />
          </span>
          <h2 className="text-sm sm:text-base font-bold text-stone-900 truncate">
            {t("liveActiveOrders")}
          </h2>
          <span className="text-xs bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-bold shrink-0">
            {orders.length}
          </span>
        </div>
        <Link
          href="/orders"
          className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 shrink-0"
        >
          {t("viewAllOrders")}
          <ChevronRight className="size-3.5 rtl:rotate-180" />
        </Link>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-stone-400 text-xs">
          {t("loadingLiveOrders")}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-12 text-center flex flex-col items-center justify-center gap-2 text-stone-400">
          <div className="size-12 rounded-2xl bg-stone-100 flex items-center justify-center mb-1">
            <ShoppingBag className="size-6 stroke-[1.5] text-stone-400" />
          </div>
          <p className="text-sm font-semibold text-stone-700">
            {t("noActiveOrders")}
          </p>
          <p className="text-xs text-stone-400">{t("noActiveOrdersDesc")}</p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {orders.map((order) => {
            const config = statusConfig[order.status] || {
              bg: "bg-stone-50 border-stone-200",
              text: "text-stone-600",
              icon: Clock,
            };
            const StatusIcon = config.icon;

            return (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-primary/[0.02] -mx-2 px-2.5 rounded-xl transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-11 rounded-xl bg-primary/[0.08] border border-primary/15 flex flex-col items-center justify-center text-primary font-extrabold text-xs shrink-0">
                    <span className="text-[10px] leading-none opacity-70">#</span>
                    <span className="leading-tight">
                      {order.orderNumber || order._id.slice(-4)}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm text-stone-900 group-hover:text-primary transition-colors truncate">
                      {order.customer?.name || t("customerFallback")}
                    </span>
                    <span className="text-xs text-stone-400 truncate">
                      <span dir="ltr">{order.customer?.phone || t("noPhone")}</span>{" "}
                      &bull; {t("itemsCount", { count: order.cartItemsCount ?? 0 })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 ps-14 sm:ps-0 shrink-0">
                  <div className="flex flex-col sm:text-end">
                    <span className="font-extrabold text-sm text-stone-900">
                      {order.totalOrderPrice} {currency}
                    </span>
                    <span className="text-[11px] text-stone-400 uppercase font-medium">
                      {order.paymentMethodType}
                    </span>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
                      config.bg,
                      config.text
                    )}
                  >
                    <StatusIcon className="size-3" />
                    {getStatusLabel(order.status)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
