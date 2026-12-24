"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import EmptyState from "@/components/shared/EmptyState";
import { OrderRowActions } from "./OrderRowActions";
import { ApiOrder, getOrderMapUrl } from "../types/order.types";
import { pickLocalized } from "@/i18n/config";
import { cn } from "@/lib/utils";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  AlertCircle,
  MapPin,
} from "lucide-react";

export interface OrderTableProps {
  data: ApiOrder[];
  serverPagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    pageSizeOptions?: number[];
    onPageSizeChange?: (pageSize: number) => void;
  };
  pageSize?: number;
}

const statusBadgeStyles: Record<string, { bg: string; text: string; icon: any }> = {
  pending: {
    bg: "bg-amber-50 border-amber-200/90",
    text: "text-amber-800",
    icon: Clock,
  },
  accepted: {
    bg: "bg-sky-50 border-sky-200/90",
    text: "text-sky-700",
    icon: CheckCircle2,
  },
  preparing: {
    bg: "bg-purple-50 border-purple-200/90",
    text: "text-purple-700",
    icon: Clock,
  },
  on_the_way: {
    bg: "bg-indigo-50 border-indigo-200/90",
    text: "text-indigo-700",
    icon: Truck,
  },
  delivered: {
    bg: "bg-emerald-50 border-emerald-200/90",
    text: "text-emerald-700",
    icon: CheckCircle2,
  },
  rejected: {
    bg: "bg-rose-50 border-rose-200/90",
    text: "text-rose-700",
    icon: XCircle,
  },
  cancelled: {
    bg: "bg-stone-100 border-stone-200",
    text: "text-stone-600",
    icon: AlertCircle,
  },
};

export function OrderTable({
  data,
  serverPagination,
  pageSize,
}: OrderTableProps) {
  const locale = useLocale();
  const t = useTranslations("orders");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const formatDate = React.useCallback(
    (dateStr?: string) => {
      if (!dateStr) return tCommon("justNow");
      try {
        const d = new Date(dateStr);
        return d.toLocaleTimeString(locale === "ar" ? "ar-EG" : undefined, {
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {
        return tCommon("today");
      }
    },
    [locale, tCommon]
  );

  const getStatusLabel = React.useCallback(
    (status: string) => {
      const known = [
        "pending",
        "accepted",
        "preparing",
        "on_the_way",
        "delivered",
        "rejected",
        "cancelled",
      ];
      return known.includes(status) ? t(`statuses.${status}` as any) : status;
    },
    [t]
  );

  const columns = React.useMemo<UniTableColumn<ApiOrder>[]>(
    () => [
      {
        id: "order_number",
        header: t("table.orderNumber"),
        cell: (_, order) => (
          <Link
            href={`/orders/${order._id}`}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="size-9 rounded-xl bg-primary/[0.08] border border-primary/15 text-primary font-extrabold text-xs flex items-center justify-center shrink-0">
              #{order.orderNumber || order._id.slice(-4)}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-stone-900 group-hover:text-primary transition-colors">
                {t("table.orderPrefix")}
                {order.orderNumber || order._id.slice(-4)}
              </span>
              <span className="text-[11px] text-stone-400">
                {formatDate(order.createdAt)}
              </span>
            </div>
          </Link>
        ),
      },
      {
        id: "customer",
        header: t("table.customer"),
        cell: (_, order) => (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-stone-800 leading-tight">
              {order.customer?.name || tCommon("roles.user")}
            </span>
            <span className="text-xs text-stone-400 mt-0.5" dir="ltr">
              {order.customer?.phone || "—"}
            </span>
          </div>
        ),
      },
      {
        id: "items",
        header: t("table.items"),
        cell: (_, order) => (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-stone-700">
              {t("table.itemsCount", { count: order.cartItems?.length || 0 })}
            </span>
            <span className="text-xs text-stone-400 line-clamp-1 max-w-[160px]">
              {order.cartItems
                ?.map(
                  (it) =>
                    `${it.quantity}x ${pickLocalized(
                      locale,
                      it.title || it.name,
                      it.titleAr || it.nameAr,
                      "Dish"
                    )}`
                )
                .join(", ")}
            </span>
          </div>
        ),
      },
      {
        id: "total",
        header: t("table.total"),
        cell: (_, order) => (
          <div className="flex flex-col">
            <span className="text-sm font-extrabold text-stone-900">
              {order.totalOrderPrice} {currency}
            </span>
            <span className="text-[11px] text-stone-400 uppercase font-medium">
              {order.paymentMethodType} &bull;{" "}
              {order.isPaid ? t("table.paid") : t("table.unpaid")}
            </span>
          </div>
        ),
      },
      {
        id: "zone",
        header: t("table.zoneDriver"),
        cell: (_, order) => {
          const driver =
            order.delivery && typeof order.delivery === "object"
              ? order.delivery
              : undefined;
          return (
            <div className="flex flex-col min-w-0">
              <span className="text-sm text-stone-700 font-medium">
                {pickLocalized(
                  locale,
                  order.deliveryZone?.name || order.shippingAddress?.city,
                  order.deliveryZone?.nameAr || order.shippingAddress?.cityAr,
                  t("table.directDelivery")
                )}
              </span>
              {driver ? (
                <span className="text-xs text-indigo-600 font-semibold flex items-center gap-1 mt-0.5">
                  <Truck className="size-3 shrink-0" />
                  {driver.name}
                </span>
              ) : (
                <span className="text-xs text-stone-400 line-clamp-1 max-w-[140px]">
                  {order.shippingAddress?.details || t("table.directDelivery")}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "map",
        header: t("table.map"),
        className: "w-20",
        cell: (_, order) => {
          const mapUrl = getOrderMapUrl(order.shippingAddress);
          if (!mapUrl) {
            return <span className="text-xs text-stone-300">—</span>;
          }
          return (
            <a
              href={mapUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              title={t("actions.openLocationMap")}
              aria-label={t("actions.openLocationMap")}
              className="size-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 hover:bg-sky-600 hover:text-white hover:border-sky-600 flex items-center justify-center transition-all shrink-0 cursor-pointer shadow-2xs"
            >
              <MapPin className="size-4" />
            </a>
          );
        },
      },
      {
        id: "status",
        header: t("table.status"),
        cell: (_, order) => {
          const config = statusBadgeStyles[order.status] || {
            bg: "bg-stone-50 border-stone-200",
            text: "text-stone-600",
            icon: Clock,
          };
          const Icon = config.icon;

          return (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
                config.bg,
                config.text
              )}
            >
              <Icon className="size-3" />
              {getStatusLabel(order.status)}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "",
        className: "w-44 text-end",
        cell: (_, order) => <OrderRowActions order={order} />,
      },
    ],
    [t, tCommon, currency, locale, formatDate, getStatusLabel]
  );

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        serverPagination={serverPagination}
        pageSize={pageSize}
        itemLabel={t("itemLabel")}
        emptyMessage={
          <EmptyState
            icon={ShoppingBag}
            title={t("table.emptyTitle")}
            description={t("table.emptyDescription")}
          />
        }
      />
    </div>
  );
}
