"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Clock, ChevronRight, CheckCircle2, Truck, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { ActiveOrderSummary } from "../types/overview.types";

interface OverviewActiveOrdersProps {
  orders?: ActiveOrderSummary[];
  isLoading?: boolean;
}

const statusConfig: Record<string, { bg: string; text: string; icon: any }> = {
  pending: { bg: "bg-amber-50 border-amber-200", text: "text-amber-700", icon: Clock },
  accepted: { bg: "bg-sky-50 border-sky-200", text: "text-sky-700", icon: CheckCircle2 },
  preparing: { bg: "bg-purple-50 border-purple-200", text: "text-purple-700", icon: Clock },
  on_the_way: { bg: "bg-indigo-50 border-indigo-200", text: "text-indigo-700", icon: Truck },
};

export function OverviewActiveOrders({ orders = [], isLoading }: OverviewActiveOrdersProps) {
  const t = useTranslations("overview");
  const tOrders = useTranslations("orders");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const getStatusLabel = (status: string) => {
    const known = ["pending", "accepted", "preparing", "on_the_way", "delivered", "rejected", "cancelled"];
    return known.includes(status) ? tOrders(`statuses.${status}` as any) : status;
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="size-2 rounded-full bg-amber-500 animate-pulse" />
          <h2 className="text-base font-bold text-zinc-900">{t("liveActiveOrders")}</h2>
          <span className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full font-semibold">
            {orders.length}
          </span>
        </div>
        <Link
          href="/orders"
          className="text-xs font-semibold text-brand-orange hover:underline flex items-center gap-1"
        >
          {t("viewAllOrders")}
          <ChevronRight className="size-3.5 rtl:rotate-180" />
        </Link>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-zinc-400 text-xs">{t("loadingLiveOrders")}</div>
      ) : orders.length === 0 ? (
        <div className="py-12 text-center flex flex-col items-center justify-center gap-2 text-zinc-400">
          <ShoppingBag className="size-8 stroke-1" />
          <p className="text-sm font-medium text-zinc-600">{t("noActiveOrders")}</p>
          <p className="text-xs text-zinc-400">{t("noActiveOrdersDesc")}</p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-100">
          {orders.map((order) => {
            const config = statusConfig[order.status] || {
              bg: "bg-zinc-50 border-zinc-200",
              text: "text-zinc-600",
              icon: Clock,
            };
            const StatusIcon = config.icon;

            return (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="py-3.5 flex items-center justify-between hover:bg-zinc-50/80 -mx-2 px-2 rounded-xl transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-amber-50 border border-amber-100 flex flex-col items-center justify-center text-amber-900 font-bold text-xs">
                    <span>#</span>
                    <span>{order.orderNumber || order._id.slice(-4)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm text-zinc-900 group-hover:text-brand-orange transition-colors">
                      {order.customer?.name || t("customerFallback")}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {order.customer?.phone || t("noPhone")} &bull;{" "}
                      {t("itemsCount", { count: order.cartItemsCount ?? 0 })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex flex-col text-end">
                    <span className="font-bold text-sm text-zinc-900">
                      {order.totalOrderPrice} {currency}
                    </span>
                    <span className="text-[11px] text-zinc-400 uppercase">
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
