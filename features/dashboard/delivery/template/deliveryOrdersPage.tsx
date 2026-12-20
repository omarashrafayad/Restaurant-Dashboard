"use client";

import * as React from "react";
import Link from "next/link";
import {
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  MapPin,
  Navigation,
  Banknote,
  RefreshCw,
  Eye,
  Package,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";

type ScopeTab = "active" | "history" | "all";

const statusBadgeConfig: Record<
  string,
  { label: string; bg: string; text: string }
> = {
  on_the_way: {
    label: "On The Way",
    bg: "bg-indigo-50 border-indigo-200",
    text: "text-indigo-700",
  },
  delivered: {
    label: "Delivered",
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
  },
  cancelled: {
    label: "Cancelled",
    bg: "bg-zinc-100 border-zinc-200",
    text: "text-zinc-600",
  },
  rejected: {
    label: "Rejected",
    bg: "bg-rose-50 border-rose-200",
    text: "text-rose-700",
  },
};

export default function DeliveryOrdersPage() {
  const user = useAuthStore((s) => s.user);
  const [scope, setScope] = React.useState<ScopeTab>("active");
  const [date, setDate] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [confirmOrder, setConfirmOrder] = React.useState<ApiOrder | null>(null);

  const {
    data: response,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useDeliveryOrders({
    page,
    limit: 20,
    scope: scope === "all" ? undefined : scope,
    date: date || undefined,
    sort: "-createdAt",
  });

  const deliverMutation = useMarkOrderDelivered();

  const orders = response?.items || [];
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

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={`My Deliveries${user?.name ? ` • ${user.name}` : ""}`}
        description="View orders assigned to you, navigate to customer addresses, and mark deliveries complete."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-xl h-10 px-3.5 text-xs font-semibold gap-1.5 cursor-pointer"
          >
            <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col gap-6 max-w-6xl w-full">
        {/* Driver Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-indigo-600">
                {activeCount}
              </span>
              <span className="text-xs text-zinc-500 block mt-0.5">
                On The Way (This Page)
              </span>
            </div>
            <div className="size-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Truck className="size-5" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-amber-600">
                {cashToCollect.toLocaleString()} EGP
              </span>
              <span className="text-xs text-zinc-500 block mt-0.5">
                Cash To Collect (Active)
              </span>
            </div>
            <div className="size-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Banknote className="size-5" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-zinc-900">
                {totalCount}
              </span>
              <span className="text-xs text-zinc-500 block mt-0.5">
                Total Matching Orders
              </span>
            </div>
            <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Package className="size-5" />
            </div>
          </div>
        </div>

        {/* Scope Tabs & Date Filter */}
        <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { label: "Active Deliveries", value: "active" },
                { label: "Completed History", value: "history" },
                { label: "All Assigned", value: "all" },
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
                  "px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer",
                  scope === tab.value
                    ? "bg-[#FFF9F2] border-brand-orange text-[#D97706]"
                    : "bg-zinc-50 border-zinc-200/70 text-zinc-600 hover:bg-zinc-100"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
              className="h-9 w-40 rounded-xl text-xs bg-white"
            />
            {date && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDate("");
                  setPage(1);
                }}
                className="h-9 rounded-xl text-xs text-zinc-500"
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Orders List */}
        {isLoading ? (
          <LoadingSpinner title="Loading your assigned deliveries..." />
        ) : isError ? (
          <GlobalError message="Failed to load delivery orders" />
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-8 shadow-2xs">
            <EmptyState
              icon={Truck}
              title={
                scope === "active"
                  ? "No active deliveries right now"
                  : "No assigned orders found"
              }
              description={
                scope === "active"
                  ? "When the restaurant dispatches an order to you, it will appear here automatically."
                  : "Try clearing the date filter or switching tabs."
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map((order) => {
              const badge = statusBadgeConfig[order.status] || {
                label: order.status,
                bg: "bg-zinc-50 border-zinc-200",
                text: "text-zinc-700",
              };
              const customerPhone =
                order.customer?.phone || order.shippingAddress?.phone;
              const mapUrl = getOrderMapUrl(order.shippingAddress);
              const isCashDue =
                order.paymentMethodType === "cash" && !order.isPaid;

              return (
                <div
                  key={order._id}
                  className={cn(
                    "bg-white rounded-2xl border p-5 shadow-2xs flex flex-col justify-between gap-4 transition-all",
                    order.status === "on_the_way"
                      ? "border-indigo-200/90 ring-1 ring-indigo-500/5"
                      : "border-zinc-200/80"
                  )}
                >
                  {/* Top Row: Order # + Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-extrabold text-sm flex items-center justify-center shrink-0">
                        #{order.orderNumber || order._id.slice(-4)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-zinc-900">
                          {order.customer?.name || "Customer"}
                        </h3>
                        <span className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                          <Clock className="size-3" />
                          {new Date(order.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {typeof order.remainingMinutes === "number" &&
                            order.status === "on_the_way" && (
                              <span className="text-amber-700 font-semibold ml-1">
                                • {order.remainingMinutes} min left
                              </span>
                            )}
                        </span>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0",
                        badge.bg,
                        badge.text
                      )}
                    >
                      {order.status === "on_the_way" ? (
                        <Truck className="size-3" />
                      ) : (
                        <CheckCircle2 className="size-3" />
                      )}
                      {badge.label}
                    </span>
                  </div>

                  {/* Address & Contact */}
                  <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100 space-y-2 text-xs">
                    <div className="flex items-start gap-2">
                      <MapPin className="size-4 text-brand-orange shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-zinc-900 block">
                          {order.deliveryZone?.name ||
                            order.shippingAddress?.city ||
                            "Delivery Zone"}
                          {order.shippingAddress?.alias
                            ? ` (${order.shippingAddress.alias})`
                            : ""}
                        </span>
                        <p className="text-zinc-600 mt-0.5">
                          {order.shippingAddress?.details || "Direct delivery"}
                        </p>
                        {(order.shippingAddress?.building ||
                          order.shippingAddress?.floor ||
                          order.shippingAddress?.apartment) && (
                          <span className="text-zinc-500 block mt-0.5">
                            Bldg: {order.shippingAddress.building || "—"} • Floor:{" "}
                            {order.shippingAddress.floor || "—"} • Apt:{" "}
                            {order.shippingAddress.apartment || "—"}
                          </span>
                        )}
                        {order.shippingAddress?.landmark && (
                          <span className="text-zinc-500 block mt-0.5">
                            Landmark: {order.shippingAddress.landmark}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-zinc-200/60">
                      {customerPhone && (
                        <a
                          href={`tel:${customerPhone}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 text-zinc-800 hover:border-brand-orange hover:text-brand-orange font-semibold transition-colors"
                        >
                          <Phone className="size-3.5" />
                          {customerPhone}
                        </a>
                      )}
                      {mapUrl && (
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 font-semibold transition-colors"
                        >
                          <Navigation className="size-3.5" />
                          Open Maps
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Items & Notes Summary */}
                  <div className="space-y-1.5 text-xs">
                    <div className="text-zinc-600 space-y-1">
                      {order.cartItems?.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-2">
                          <span className="font-medium text-zinc-800">
                            {item.quantity}x {item.title || item.name || "Dish"}
                            {item.addons && item.addons.length > 0 && (
                              <span className="text-zinc-400 font-normal">
                                {" "}
                                (+{item.addons.map((a) => a.nameEn || a.nameAr).join(", ")})
                              </span>
                            )}
                          </span>
                        </div>
                      ))}
                      {(order.cartItems?.length || 0) > 3 && (
                        <span className="text-[11px] text-zinc-400 block">
                          +{(order.cartItems?.length || 0) - 3} more item(s)
                        </span>
                      )}
                    </div>

                    {order.notes && (
                      <div className="p-2 rounded-lg bg-amber-50 border border-amber-200/70 text-[11px] text-amber-900 flex items-start gap-1.5">
                        <AlertCircle className="size-3.5 shrink-0 mt-0.5" />
                        <span>{order.notes}</span>
                      </div>
                    )}
                  </div>

                  {/* Payment & Actions Footer */}
                  <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-base font-extrabold text-zinc-900 block">
                        {order.totalOrderPrice?.toLocaleString()} EGP
                      </span>
                      <span
                        className={cn(
                          "text-[11px] font-semibold",
                          isCashDue ? "text-amber-700" : "text-emerald-600"
                        )}
                      >
                        {isCashDue
                          ? "Cash on Delivery • Collect Cash"
                          : `${order.paymentMethodType?.toUpperCase()} • Paid`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href={`/delivery/${order._id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl text-xs h-9 gap-1.5 cursor-pointer"
                        >
                          <Eye className="size-3.5" />
                          Details
                        </Button>
                      </Link>

                      {order.status === "on_the_way" && (
                        <Button
                          size="sm"
                          onClick={() => setConfirmOrder(order)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-9 font-semibold gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="size-3.5" />
                          Mark Delivered
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-zinc-500">
              Page {page} of {totalPages} ({totalCount} orders)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl text-xs"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-xl text-xs"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Confirm Delivery Modal */}
      {confirmOrder && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <h3 className="font-bold text-base text-zinc-900">
                Complete Delivery #{confirmOrder.orderNumber || confirmOrder._id.slice(-4)}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmOrder(null)}
                className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-zinc-600">
              <p>
                Confirm that you have handed this order to{" "}
                <strong className="text-zinc-900">
                  {confirmOrder.customer?.name || "the customer"}
                </strong>
                .
              </p>
              {confirmOrder.paymentMethodType === "cash" && !confirmOrder.isPaid && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-semibold flex items-center gap-2">
                  <Banknote className="size-4 shrink-0" />
                  <span>
                    Collect {confirmOrder.totalOrderPrice?.toLocaleString()} EGP cash
                    (will be marked paid automatically).
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmOrder(null)}
                className="rounded-xl cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmDeliver}
                disabled={deliverMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer gap-1.5"
              >
                {deliverMutation.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-3.5" />
                    Confirm Delivered
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
