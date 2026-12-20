"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ChevronLeft,
  Clock,
  CheckCircle2,
  Truck,
  CreditCard,
  MapPin,
  User,
  Phone,
  XCircle,
  Trash2,
  Ban,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useOrder,
  useAcceptOrder,
  useRejectOrder,
  useUpdateOrderStatus,
  useMarkOrderDelivered,
  useMarkOrderPaid,
  useDeleteOrder,
} from "../hooks/useOrders";
import { useSettings } from "@/features/dashboard/settings/hooks/useSettings";
import { getOrderMapUrl } from "../types/order.types";
import { DispatchDriverModal } from "../components/DispatchDriverModal";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import { useAuthStore } from "@/stores/useAuthStore";
import { pickLocalized } from "@/i18n/config";
import { resolveImageUrl } from "@/lib/utils";

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("orders");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === "admin";

  const [rejectReason, setRejectReason] = React.useState("خارج نطاق التوصيل");
  const [showRejectBox, setShowRejectBox] = React.useState(false);
  const [cancelReason, setCancelReason] = React.useState("");
  const [showCancelBox, setShowCancelBox] = React.useState(false);
  const [showDispatchModal, setShowDispatchModal] = React.useState(false);

  const { data: order, isLoading, isError } = useOrder(orderId);
  const { data: settings } = useSettings(showRejectBox);
  const presetReasons = settings?.rejectionReasons || [];

  const acceptMutation = useAcceptOrder();
  const rejectMutation = useRejectOrder();
  const updateStatusMutation = useUpdateOrderStatus();
  const deliverMutation = useMarkOrderDelivered();
  const payMutation = useMarkOrderPaid();
  const deleteMutation = useDeleteOrder();

  if (isLoading) return <LoadingSpinner title={t("loadingDetail")} />;
  if (isError || !order) return <GlobalError message={t("failedDetail")} />;

  const driver =
    order.delivery && typeof order.delivery === "object" ? order.delivery : undefined;
  const mapUrl = getOrderMapUrl(order.shippingAddress);
  const canStaffCancel =
    order.status === "pending" ||
    order.status === "accepted" ||
    order.status === "preparing";
  const isVoid = order.status === "rejected" || order.status === "cancelled";

  const getStatusLabel = (status: string) => {
    const known = ["pending", "accepted", "preparing", "on_the_way", "delivered", "rejected", "cancelled"];
    return known.includes(status) ? t(`statuses.${status}` as any) : status;
  };

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={`${t("table.orderPrefix")}${order.orderNumber || order._id.slice(-5)}`}
        description={t("detail.placedOn", {
          date: new Date(order.createdAt).toLocaleString(locale === "ar" ? "ar-EG" : undefined),
          status: getStatusLabel(order.status),
        })}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/orders">
              <Button variant="outline" size="sm" className="rounded-xl gap-1 text-xs">
                <ChevronLeft className="size-4 rtl:rotate-180" />
                {t("actions.backToOrders")}
              </Button>
            </Link>
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                disabled={deleteMutation.isPending}
                onClick={() => {
                  if (confirm(t("actions.deleteConfirm"))) {
                    deleteMutation.mutate(order._id, {
                      onSuccess: () => router.push("/orders"),
                    });
                  }
                }}
                className="rounded-xl gap-1 text-xs text-red-600 border-red-200 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="size-3.5" />
                {tCommon("delete")}
              </Button>
            )}
          </div>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-zinc-900">{t("detail.orderedDishes")}</h2>
            <div className="divide-y divide-zinc-100">
              {order.cartItems?.map((item, idx) => {
                const imgUrl = resolveImageUrl(item.imageCover);
                const primaryName = pickLocalized(
                  locale,
                  item.title || item.name,
                  item.titleAr || item.nameAr,
                  "Dish"
                );
                const secondaryName =
                  locale === "ar" ? item.title || item.name : item.titleAr || item.nameAr;

                return (
                  <div key={idx} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="size-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center font-bold text-sm text-amber-800 shrink-0 overflow-hidden">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={primaryName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          `${item.quantity}x`
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-sm text-zinc-900 block">
                          {item.quantity}x {primaryName}
                        </span>
                        {secondaryName && secondaryName !== primaryName && (
                          <span className="text-xs text-zinc-400 block">{secondaryName}</span>
                        )}
                        {item.color && (
                          <span className="text-[11px] text-zinc-500 block">
                            {t("detail.option", { color: item.color })}
                          </span>
                        )}
                        {item.addons && item.addons.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.addons.map((a, aIdx) => (
                              <span
                                key={aIdx}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 text-[11px] font-medium"
                              >
                                +{a.quantity}x {pickLocalized(locale, a.nameEn, a.nameAr, "Extra")} ({a.price} {currency})
                              </span>
                            ))}
                          </div>
                        )}
                        {item.notes && (
                          <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-1.5 inline-block">
                            {t("detail.note", { note: item.notes })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <span className="font-bold text-sm text-zinc-900">
                        {(item.lineTotal ?? item.price * item.quantity).toLocaleString()} {currency}
                      </span>
                      <span className="text-xs text-zinc-400 block">
                        {item.quantity} &times; {item.price} {currency}
                        {item.addonsTotal ? ` ${t("detail.extras", { amount: item.addonsTotal })}` : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {order.notes && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900">
                <strong>{t("detail.orderNote")}</strong> {order.notes}
              </div>
            )}

            {(order.rejectionReason || order.cancellationReason) && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <strong>
                  {order.rejectionReason
                    ? t("detail.rejectionReason")
                    : t("detail.cancellationReason")}
                </strong>{" "}
                {order.rejectionReason || order.cancellationReason}
              </div>
            )}

            <div className="pt-4 border-t border-zinc-100 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-500">
                <span>{t("detail.subtotal")}</span>
                <span>{order.subtotal?.toLocaleString()} {currency}</span>
              </div>
              {!!order.itemsDiscount && order.itemsDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>{t("detail.promotionDiscount")}</span>
                  <span>-{order.itemsDiscount.toLocaleString()} {currency}</span>
                </div>
              )}
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>{t("detail.couponDiscount", { code: order.couponCode || "" })}</span>
                  <span>-{order.couponDiscount?.toLocaleString()} {currency}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-500">
                <span>{t("detail.deliveryFee")}</span>
                <span>{order.shippingPrice?.toLocaleString()} {currency}</span>
              </div>
              {order.taxPrice > 0 && (
                <div className="flex justify-between text-zinc-500">
                  <span>{t("detail.tax")}</span>
                  <span>{order.taxPrice?.toLocaleString()} {currency}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-zinc-900 pt-2 border-t border-zinc-200">
                <span>{t("detail.totalAmount")}</span>
                <span>{order.totalOrderPrice?.toLocaleString()} {currency}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-zinc-900">{t("detail.statusHistory")}</h2>
            <div className="space-y-3">
              {order.statusHistory && order.statusHistory.length > 0 ? (
                order.statusHistory.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className="size-2 rounded-full bg-brand-orange mt-1.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-zinc-800 uppercase tracking-wide">
                        {getStatusLabel(step.status)}
                      </span>
                      {step.actor && (
                        <span className="ms-2 px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500 text-[10px] uppercase font-semibold">
                          {step.actor}
                        </span>
                      )}
                      <span className="text-zinc-400 ms-2">
                        {new Date(step.at).toLocaleString(locale === "ar" ? "ar-EG" : undefined)}
                      </span>
                      {step.note && <p className="text-zinc-500 mt-0.5">{step.note}</p>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-400">
                  {t("detail.currentStatus")}{" "}
                  <strong className="text-zinc-700">{getStatusLabel(order.status)}</strong>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900">{t("detail.kitchenOperations")}</h3>
            <div className="space-y-2">
              {order.status === "pending" && (
                <>
                  <Button
                    onClick={() =>
                      acceptMutation.mutate({
                        orderId: order._id,
                        eta: order.estimatedDeliveryMinutes ?? 45,
                      })
                    }
                    disabled={acceptMutation.isPending}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-10 gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="size-4" />
                    {t("actions.acceptAndSend")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowRejectBox((v) => !v)}
                    className="w-full border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs h-10 gap-2 cursor-pointer"
                  >
                    <XCircle className="size-4" />
                    {t("actions.rejectOrder")}
                  </Button>
                  {showRejectBox && (
                    <div className="space-y-2 pt-2 border-t border-zinc-100">
                      {presetReasons.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {presetReasons.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setRejectReason(preset)}
                              className={`px-2 py-0.5 rounded-md text-[11px] border cursor-pointer ${
                                rejectReason === preset
                                  ? "bg-rose-50 border-rose-300 text-rose-700 font-semibold"
                                  : "bg-zinc-50 border-zinc-200 text-zinc-600"
                              }`}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      )}
                      <Input
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder={t("modals.rejectPlaceholder")}
                        className="h-9 rounded-xl text-xs"
                      />
                      <Button
                        size="sm"
                        disabled={rejectMutation.isPending || !rejectReason.trim()}
                        onClick={() =>
                          rejectMutation.mutate(
                            { orderId: order._id, reason: rejectReason.trim() },
                            { onSuccess: () => setShowRejectBox(false) }
                          )
                        }
                        className="w-full bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs"
                      >
                        {t("modals.confirmRejection")}
                      </Button>
                    </div>
                  )}
                </>
              )}

              {order.status === "accepted" && (
                <>
                  <Button
                    onClick={() =>
                      updateStatusMutation.mutate({ orderId: order._id, status: "preparing" })
                    }
                    disabled={updateStatusMutation.isPending}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs h-10 gap-2 cursor-pointer"
                  >
                    <Clock className="size-4" />
                    {t("actions.startPreparing")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowDispatchModal(true)}
                    className="w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50 rounded-xl text-xs h-10 gap-2 cursor-pointer"
                  >
                    <Truck className="size-4" />
                    {t("actions.dispatchDirectly")}
                  </Button>
                </>
              )}

              {order.status === "preparing" && (
                <Button
                  onClick={() => setShowDispatchModal(true)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs h-10 gap-2 cursor-pointer"
                >
                  <Truck className="size-4" />
                  {t("actions.assignAndDispatch")}
                </Button>
              )}

              {order.status === "on_the_way" && (
                <Button
                  onClick={() => deliverMutation.mutate(order._id)}
                  disabled={deliverMutation.isPending}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-10 gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="size-4" />
                  {t("actions.markDelivered")}
                </Button>
              )}

              {canStaffCancel && (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => setShowCancelBox((v) => !v)}
                    className="w-full text-zinc-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-xs h-9 gap-1.5 cursor-pointer"
                  >
                    <Ban className="size-3.5" />
                    {t("actions.cancelOrder")}
                  </Button>
                  {showCancelBox && (
                    <div className="space-y-2 pt-2 border-t border-zinc-100">
                      <Input
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder={t("modals.cancelPlaceholder")}
                        className="h-9 rounded-xl text-xs"
                      />
                      <Button
                        size="sm"
                        disabled={updateStatusMutation.isPending}
                        onClick={() =>
                          updateStatusMutation.mutate(
                            {
                              orderId: order._id,
                              status: "cancelled",
                              reason: cancelReason.trim() || undefined,
                            },
                            { onSuccess: () => setShowCancelBox(false) }
                          )
                        }
                        className="w-full bg-zinc-800 hover:bg-zinc-900 text-white rounded-xl text-xs cursor-pointer"
                      >
                        {t("actions.confirmCancellation")}
                      </Button>
                    </div>
                  )}
                </>
              )}

              {!order.isPaid && !isVoid && (
                <Button
                  onClick={() => payMutation.mutate(order._id)}
                  disabled={payMutation.isPending}
                  variant="outline"
                  className="w-full border-amber-300 text-amber-700 hover:bg-amber-50 rounded-xl text-xs h-10 gap-2 cursor-pointer"
                >
                  <CreditCard className="size-4" />
                  {t("actions.markOrderPaid")}
                </Button>
              )}
            </div>
          </div>

          {driver && (
            <div className="bg-white rounded-2xl border border-indigo-200/80 p-6 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                <Truck className="size-4 text-indigo-600" />
                {t("detail.assignedDriver")}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2.5 text-zinc-700">
                  <User className="size-4 text-zinc-400" />
                  <span className="font-semibold text-sm">{driver.name}</span>
                </div>
                {driver.phone && (
                  <a
                    href={`tel:${driver.phone}`}
                    className="flex items-center gap-2.5 text-indigo-600 hover:underline font-medium"
                  >
                    <Phone className="size-4" />
                    <span dir="ltr">{driver.phone}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900">{t("detail.customerDetails")}</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-zinc-700">
                <User className="size-4 text-zinc-400" />
                <span className="font-semibold text-sm">
                  {order.customer?.name || tCommon("roles.user")}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-700">
                <Phone className="size-4 text-zinc-400" />
                {order.customer?.phone || order.shippingAddress?.phone ? (
                  <a
                    href={`tel:${order.customer?.phone || order.shippingAddress?.phone}`}
                    className="text-brand-orange hover:underline font-medium"
                    dir="ltr"
                  >
                    {order.customer?.phone || order.shippingAddress?.phone}
                  </a>
                ) : (
                  <span>{t("detail.noPhone")}</span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900">{t("detail.deliveryAddress")}</h3>
            <div className="space-y-2 text-xs text-zinc-600">
              <div className="flex items-start gap-2">
                <MapPin className="size-4 text-zinc-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-zinc-800 block">
                    {pickLocalized(
                      locale,
                      order.deliveryZone?.name || order.shippingAddress?.city,
                      order.deliveryZone?.nameAr || order.shippingAddress?.cityAr,
                      t("table.directDelivery")
                    )}
                    {order.shippingAddress?.alias ? ` (${order.shippingAddress.alias})` : ""}
                  </span>
                  <p className="mt-1 text-zinc-500">
                    {order.shippingAddress?.details || t("table.directDelivery")}
                  </p>
                  {(order.shippingAddress?.building ||
                    order.shippingAddress?.floor ||
                    order.shippingAddress?.apartment) && (
                    <span className="text-zinc-400 block mt-1">
                      {t("detail.bldgFloorApt", {
                        building: order.shippingAddress.building || "—",
                        floor: order.shippingAddress.floor || "—",
                        apartment: order.shippingAddress.apartment || "—",
                      })}
                    </span>
                  )}
                  {order.shippingAddress?.landmark && (
                    <span className="text-zinc-400 block mt-0.5">
                      {t("detail.landmark", {
                        landmark: order.shippingAddress.landmark,
                      })}
                    </span>
                  )}
                  {mapUrl && (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-orange underline block mt-1.5 font-semibold"
                    >
                      {t("detail.openMap")}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <DispatchDriverModal
        order={order}
        isOpen={showDispatchModal}
        onClose={() => setShowDispatchModal(false)}
      />
    </div>
  );
}
