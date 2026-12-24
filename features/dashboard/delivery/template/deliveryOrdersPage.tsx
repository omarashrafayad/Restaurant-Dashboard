"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  MapPin,
  Banknote,
  RefreshCw,
  Eye,
  Package,
  Loader2,
  Calendar,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import UniTable, { UniTableColumn } from "@/components/shared/uniTable";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import EmptyState from "@/components/shared/EmptyState";
import {
  useDeliveryOrders,
  useMarkOrderDelivered,
} from "@/features/dashboard/orders/hooks/useOrders";
import {
  ApiOrder,
  getOrderMapUrl,
} from "@/features/dashboard/orders/types/order.types";
import { useAuthStore } from "@/stores/useAuthStore";
import { pickLocalized } from "@/i18n/config";
import { cn } from "@/lib/utils";

type ScopeTab = "active" | "history" | "all";

const statusBadgeStyles: Record<string, { bg: string; text: string }> = {
  on_the_way: {
    bg: "bg-indigo-50 border-indigo-200",
    text: "text-indigo-700",
  },
  delivered: {
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
  },
  cancelled: {
    bg: "bg-stone-100 border-stone-200",
    text: "text-stone-600",
  },
  rejected: {
    bg: "bg-rose-50 border-rose-200",
    text: "text-rose-700",
  },
};

export default function DeliveryOrdersPage() {
  const locale = useLocale();
  const t = useTranslations("delivery");
  const tOrders = useTranslations("orders");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const user = useAuthStore((s) => s.user);
  const [scope, setScope] = React.useState<ScopeTab>("active");
  const [date, setDate] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const [confirmOrder, setConfirmOrder] = React.useState<ApiOrder | null>(null);

  const {
    data: response,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useDeliveryOrders({
    page,
    limit: pageSize,
    scope: scope === "all" ? undefined : scope,
    date: date || undefined,
    sort: "-createdAt",
  });

  const deliverMutation = useMarkOrderDelivered();

  const orders = React.useMemo(() => response?.items || [], [response?.items]);
  const totalCount = response?.totalCount ?? 0;
  const totalPages = response?.totalPages ?? 1;

  const activeCount = orders.filter((o) => o.status === "on_the_way").length;
  const cashToCollect = orders
    .filter(
      (o) =>
        o.status === "on_the_way" &&
        o.paymentMethodType === "cash" &&
        !o.isPaid
    )
    .reduce((sum, o) => sum + (o.totalOrderPrice || 0), 0);

  const handleConfirmDeliver = () => {
    if (!confirmOrder) return;
    deliverMutation.mutate(confirmOrder._id, {
      onSuccess: () => setConfirmOrder(null),
    });
  };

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
      return known.includes(status)
        ? tOrders(`statuses.${status}` as any)
        : status;
    },
    [tOrders]
  );

  const columns = React.useMemo<UniTableColumn<ApiOrder>[]>(
    () => [
      {
        id: "order_number",
        header: tOrders("table.orderNumber"),
        cell: (_, order) => (
          <Link
            href={`/delivery/${order._id}`}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="size-9 rounded-xl bg-primary/[0.08] border border-primary/15 text-primary font-extrabold text-xs flex items-center justify-center shrink-0">
              #{order.orderNumber || order._id.slice(-4)}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-stone-900 group-hover:text-primary transition-colors">
                {tOrders("table.orderPrefix")}
                {order.orderNumber || order._id.slice(-4)}
              </span>
              <span className="text-[11px] text-stone-400 flex items-center gap-1">
                <Clock className="size-3" />
                {new Date(order.createdAt).toLocaleTimeString(
                  locale === "ar" ? "ar-EG" : undefined,
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                )}
                {typeof order.remainingMinutes === "number" &&
                  order.status === "on_the_way" && (
                    <span className="text-primary font-semibold ms-1">
                      • {tCommon("minLeft", { minutes: order.remainingMinutes })}
                    </span>
                  )}
              </span>
            </div>
          </Link>
        ),
      },
      {
        id: "customer",
        header: tOrders("table.customer"),
        cell: (_, order) => {
          const phone = order.customer?.phone || order.shippingAddress?.phone;
          return (
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-stone-900 leading-tight">
                {order.customer?.name || tCommon("roles.user")}
              </span>
              {phone ? (
                <a
                  href={`tel:${phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1 mt-0.5"
                >
                  <Phone className="size-3 shrink-0" />
                  <span dir="ltr">{phone}</span>
                </a>
              ) : (
                <span className="text-xs text-stone-400 mt-0.5">—</span>
              )}
            </div>
          );
        },
      },
      {
        id: "items",
        header: tOrders("table.items"),
        cell: (_, order) => (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-stone-700">
              {tOrders("table.itemsCount", {
                count: order.cartItems?.length || 0,
              })}
            </span>
            <span className="text-xs text-stone-400 line-clamp-1 max-w-[170px]">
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
        id: "address",
        header: tOrders("detail.deliveryAddress"),
        cell: (_, order) => {
          const zoneLabel = pickLocalized(
            locale,
            order.deliveryZone?.name || order.shippingAddress?.city,
            order.deliveryZone?.nameAr || order.shippingAddress?.cityAr,
            tOrders("table.directDelivery")
          );
          return (
            <div className="flex flex-col max-w-[200px]">
              <span className="text-sm font-semibold text-stone-800 truncate">
                {zoneLabel}
                {order.shippingAddress?.alias
                  ? ` (${order.shippingAddress.alias})`
                  : ""}
              </span>
              <span className="text-xs text-stone-400 truncate">
                {order.shippingAddress?.details ||
                  tOrders("table.directDelivery")}
              </span>
            </div>
          );
        },
      },
      {
        id: "map",
        header: tOrders("table.map"),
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
              title={tOrders("actions.openLocationMap")}
              aria-label={tOrders("actions.openLocationMap")}
              className="size-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 hover:bg-sky-600 hover:text-white hover:border-sky-600 flex items-center justify-center transition-all shrink-0 cursor-pointer shadow-2xs"
            >
              <MapPin className="size-4" />
            </a>
          );
        },
      },
      {
        id: "total",
        header: tOrders("table.total"),
        cell: (_, order) => {
          const isCashDue =
            order.paymentMethodType === "cash" && !order.isPaid;
          return (
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-stone-900">
                {order.totalOrderPrice?.toLocaleString()} {currency}
              </span>
              <span
                className={cn(
                  "text-[11px] font-semibold",
                  isCashDue ? "text-primary" : "text-emerald-600"
                )}
              >
                {isCashDue
                  ? t("collectCashLabel")
                  : t("paidLabel", {
                      method: order.paymentMethodType?.toUpperCase(),
                    })}
              </span>
            </div>
          );
        },
      },
      {
        id: "status",
        header: tOrders("table.status"),
        cell: (_, order) => {
          const badgeStyle = statusBadgeStyles[order.status] || {
            bg: "bg-stone-50 border-stone-200",
            text: "text-stone-700",
          };
          return (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0",
                badgeStyle.bg,
                badgeStyle.text
              )}
            >
              {order.status === "on_the_way" ? (
                <Truck className="size-3" />
              ) : (
                <CheckCircle2 className="size-3" />
              )}
              {getStatusLabel(order.status)}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "",
        className: "w-44 text-end",
        cell: (_, order) => (
          <div className="flex items-center justify-end gap-1.5">
            <Link href={`/delivery/${order._id}`}>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-lg text-stone-500 hover:text-primary hover:bg-primary/[0.07] cursor-pointer"
                title={t("details")}
              >
                <Eye className="size-4" />
              </Button>
            </Link>

            {order.status === "on_the_way" && (
              <Button
                size="sm"
                onClick={() => setConfirmOrder(order)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs h-8 px-2.5 font-semibold gap-1 cursor-pointer"
              >
                <CheckCircle2 className="size-3.5" />
                {t("markDelivered")}
              </Button>
            )}
          </div>
        ),
      },
    ],
    [currency, getStatusLabel, locale, t, tCommon, tOrders]
  );

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={`${t("title")}${user?.name ? ` • ${user.name}` : ""}`}
        description={t("description")}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-xl h-10 px-3.5 text-xs font-semibold gap-1.5 cursor-pointer"
          >
            <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
            {tCommon("refresh")}
          </Button>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6 w-full">
        {/* Driver Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-indigo-600">
                {activeCount}
              </span>
              <span className="text-xs text-stone-500 block mt-0.5">
                {t("stats.onTheWay")}
              </span>
            </div>
            <div className="size-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Truck className="size-5" />
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-primary">
                {cashToCollect.toLocaleString()} {currency}
              </span>
              <span className="text-xs text-stone-500 block mt-0.5">
                {t("stats.cashToCollect")}
              </span>
            </div>
            <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Banknote className="size-5" />
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-stone-900">
                {totalCount}
              </span>
              <span className="text-xs text-stone-500 block mt-0.5">
                {t("stats.totalMatching")}
              </span>
            </div>
            <div className="size-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Package className="size-5" />
            </div>
          </div>
        </div>

        {/* Scope Tabs & Date Filter */}
        <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { label: t("tabs.active"), value: "active" },
                { label: t("tabs.history"), value: "history" },
                { label: t("tabs.all"), value: "all" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setScope(tab.value);
                  setPage(1);
                }}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                  scope === tab.value
                    ? "bg-primary text-white border-primary shadow-xs shadow-primary/20"
                    : "bg-stone-50 border-stone-200/80 text-stone-600 hover:bg-stone-100"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-44">
              <Calendar className="absolute start-3 top-1/2 -translate-y-1/2 size-3.5 text-stone-400 pointer-events-none" />
              <Input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setPage(1);
                }}
                className="ps-8.5 h-9.5 w-full rounded-xl text-xs bg-white"
              />
            </div>
            {date && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDate("");
                  setPage(1);
                }}
                className="h-9.5 rounded-xl text-xs text-stone-500 hover:text-primary"
              >
                {tCommon("clear")}
              </Button>
            )}
          </div>
        </div>

        {/* Orders Table */}
        {isLoading ? (
          <LoadingSpinner title={t("loading")} />
        ) : isError ? (
          <GlobalError message={t("failed")} />
        ) : (
          <UniTable
            data={orders}
            columns={columns}
            enablePagination={false}
            pageSize={pageSize}
            itemLabel={tOrders("itemLabel")}
            serverPagination={{
              currentPage: page,
              totalPages,
              totalItems: totalCount,
              onPageChange: (newPage) => setPage(newPage),
              pageSizeOptions: [10, 20, 50],
              onPageSizeChange: (newSize) => {
                setPageSize(newSize);
                setPage(1);
              },
            }}
            emptyMessage={
              <EmptyState
                icon={Truck}
                title={
                  scope === "active"
                    ? t("emptyActiveTitle")
                    : t("emptyAllTitle")
                }
                description={
                  scope === "active"
                    ? t("emptyActiveDesc")
                    : t("emptyAllDesc")
                }
              />
            }
          />
        )}
      </main>

      {/* Confirm Delivery Modal */}
      <Dialog
        open={!!confirmOrder}
        onOpenChange={(open) => !open && setConfirmOrder(null)}
        size="sm"
      >
        <DialogContent onClose={() => setConfirmOrder(null)}>
          <DialogHeader
            icon={<CheckCircle2 className="size-5 text-emerald-600" />}
            className="[&>div:first-child]:bg-emerald-50"
          >
            <DialogTitle>
              {confirmOrder
                ? t("confirmTitle", {
                    number:
                      confirmOrder.orderNumber || confirmOrder._id.slice(-4),
                  })
                : ""}
            </DialogTitle>
          </DialogHeader>

          <DialogBody>
            {confirmOrder && (
              <div className="space-y-3 text-xs text-stone-600">
                <p>
                  {t("confirmBody", {
                    customer:
                      confirmOrder.customer?.name || tCommon("roles.user"),
                  })}
                </p>
                {confirmOrder.paymentMethodType === "cash" &&
                  !confirmOrder.isPaid && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-semibold flex items-center gap-2.5">
                      <Banknote className="size-4 shrink-0 text-amber-700" />
                      <span>
                        {t("confirmCashAlert", {
                          amount:
                            confirmOrder.totalOrderPrice?.toLocaleString() ?? 0,
                        })}
                      </span>
                    </div>
                  )}
              </div>
            )}
          </DialogBody>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmOrder(null)}
              className="w-full sm:w-auto"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmDeliver}
              disabled={deliverMutation.isPending}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
            >
              {deliverMutation.isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  {t("confirming")}
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-3.5" />
                  {t("confirmBtn")}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
