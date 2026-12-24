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
  MapPin,
  User,
  Phone,
  XCircle,
  Trash2,
  Ban,
  Printer,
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
  const tNav = useTranslations("nav");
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
  const deleteMutation = useDeleteOrder();

  if (isLoading) return <LoadingSpinner title={t("loadingDetail")} />;
  if (isError || !order) return <GlobalError message={t("failedDetail")} />;

  const driver =
    order.delivery && typeof order.delivery === "object"
      ? order.delivery
      : undefined;
  const mapUrl = getOrderMapUrl(order.shippingAddress);
  const canStaffCancel =
    order.status === "pending" ||
    order.status === "accepted" ||
    order.status === "preparing";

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
    return known.includes(status) ? t(`statuses.${status}` as any) : status;
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const zoneDisplay = pickLocalized(
    locale,
    order.deliveryZone?.name || order.shippingAddress?.city,
    order.deliveryZone?.nameAr || order.shippingAddress?.cityAr,
    t("table.directDelivery")
  );
  const customerPhone = order.customer?.phone || order.shippingAddress?.phone;
  const orderNumberText = order.orderNumber || order._id.slice(-5);

  return (
    <div className="flex flex-col min-h-full">
      {/* Screen-only Header */}
      <div className="no-print">
        <PageHeader
          title={`${t("table.orderPrefix")}${orderNumberText}`}
          description={t("detail.placedOn", {
            date: new Date(order.createdAt).toLocaleString(
              locale === "ar" ? "ar-EG" : undefined
            ),
            status: getStatusLabel(order.status),
          })}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handlePrintInvoice}
                className="bg-primary hover:bg-primary/90 text-white rounded-xl h-9 px-3.5 gap-1.5 text-xs font-semibold shadow-sm shadow-primary/20 cursor-pointer"
              >
                <Printer className="size-3.5" />
                {t("actions.printInvoice")}
              </Button>
              <Link href="/orders">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl h-9 gap-1 text-xs"
                >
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
                  className="rounded-xl h-9 gap-1 text-xs text-red-600 border-red-200 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  {tCommon("delete")}
                </Button>
              )}
            </div>
          }
        />
      </div>

      {/* Screen-only Main Dashboard Layout */}
      <main className="no-print flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        <div className="lg:col-span-2 space-y-5 sm:space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-stone-900">
              {t("detail.orderedDishes")}
            </h2>
            <div className="divide-y divide-stone-100">
              {order.cartItems?.map((item, idx) => {
                const imgUrl = resolveImageUrl(item.imageCover);
                const primaryName = pickLocalized(
                  locale,
                  item.title || item.name,
                  item.titleAr || item.nameAr,
                  "Dish"
                );
                const secondaryName =
                  locale === "ar"
                    ? item.title || item.name
                    : item.titleAr || item.nameAr;

                return (
                  <div
                    key={idx}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="size-12 rounded-xl bg-primary/[0.08] border border-primary/15 flex items-center justify-center font-bold text-sm text-primary shrink-0 overflow-hidden">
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
                      <div className="min-w-0">
                        <span className="font-bold text-sm text-stone-900 block">
                          {item.quantity}x {primaryName}
                        </span>
                        {secondaryName && secondaryName !== primaryName && (
                          <span className="text-xs text-stone-400 block">
                            {secondaryName}
                          </span>
                        )}
                        {item.color && (
                          <span className="text-[11px] text-stone-500 block">
                            {t("detail.option", { color: item.color })}
                          </span>
                        )}
                        {item.addons && item.addons.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.addons.map((a, aIdx) => (
                              <span
                                key={aIdx}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium"
                              >
                                +{a.quantity}x{" "}
                                {pickLocalized(locale, a.nameEn, a.nameAr, "Extra")}{" "}
                                ({a.price} {currency})
                              </span>
                            ))}
                          </div>
                        )}
                        {item.notes && (
                          <span className="text-xs text-primary bg-primary/[0.07] px-2.5 py-0.5 rounded-lg mt-1.5 inline-block">
                            {t("detail.note", { note: item.notes })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-end shrink-0 ps-15 sm:ps-0">
                      <span className="font-extrabold text-sm text-stone-900">
                        {(item.lineTotal ?? item.price * item.quantity).toLocaleString()}{" "}
                        {currency}
                      </span>
                      <span className="text-xs text-stone-400 block">
                        {item.quantity} &times; {item.price} {currency}
                        {item.addonsTotal
                          ? ` ${t("detail.extras", { amount: item.addonsTotal })}`
                          : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {order.notes && (
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900">
                <strong>{t("detail.orderNote")}</strong> {order.notes}
              </div>
            )}

            {(order.rejectionReason || order.cancellationReason) && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <strong>
                  {order.rejectionReason
                    ? t("detail.rejectionReason")
                    : t("detail.cancellationReason")}
                </strong>{" "}
                {order.rejectionReason || order.cancellationReason}
              </div>
            )}

            <div className="pt-4 border-t border-stone-100 space-y-2 text-sm">
              <div className="flex justify-between text-stone-500">
                <span>{t("detail.subtotal")}</span>
                <span>
                  {order.subtotal?.toLocaleString()} {currency}
                </span>
              </div>
              {!!order.itemsDiscount && order.itemsDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>{t("detail.promotionDiscount")}</span>
                  <span>
                    -{order.itemsDiscount.toLocaleString()} {currency}
                  </span>
                </div>
              )}
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>
                    {t("detail.couponDiscount", { code: order.couponCode || "" })}
                  </span>
                  <span>
                    -{order.couponDiscount?.toLocaleString()} {currency}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-stone-500">
                <span>{t("detail.deliveryFee")}</span>
                <span>
                  {order.shippingPrice?.toLocaleString()} {currency}
                </span>
              </div>
              {order.taxPrice > 0 && (
                <div className="flex justify-between text-stone-500">
                  <span>{t("detail.tax")}</span>
                  <span>
                    {order.taxPrice?.toLocaleString()} {currency}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-stone-900 pt-2.5 border-t border-stone-200">
                <span>{t("detail.totalAmount")}</span>
                <span className="text-primary">
                  {order.totalOrderPrice?.toLocaleString()} {currency}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-stone-900">
              {t("detail.statusHistory")}
            </h2>
            <div className="space-y-3">
              {order.statusHistory && order.statusHistory.length > 0 ? (
                order.statusHistory.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className="size-2.5 rounded-full bg-primary mt-1 shrink-0 ring-4 ring-primary/15" />
                    <div>
                      <span className="font-bold text-stone-800 uppercase tracking-wide">
                        {getStatusLabel(step.status)}
                      </span>
                      {step.actor && (
                        <span className="ms-2 px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-500 text-[10px] uppercase font-semibold">
                          {step.actor}
                        </span>
                      )}
                      <span className="text-stone-400 ms-2">
                        {new Date(step.at).toLocaleString(
                          locale === "ar" ? "ar-EG" : undefined
                        )}
                      </span>
                      {step.note && (
                        <p className="text-stone-500 mt-0.5">{step.note}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-stone-400">
                  {t("detail.currentStatus")}{" "}
                  <strong className="text-stone-700">
                    {getStatusLabel(order.status)}
                  </strong>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-5 sm:space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900">
              {t("detail.kitchenOperations")}
            </h3>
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
                    <div className="space-y-2.5 pt-2.5 border-t border-stone-100">
                      {presetReasons.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {presetReasons.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setRejectReason(preset)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer ${
                                rejectReason === preset
                                  ? "bg-rose-50 border-rose-300 text-rose-700 font-semibold"
                                  : "bg-stone-50 border-stone-200 text-stone-600"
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
                      updateStatusMutation.mutate({
                        orderId: order._id,
                        status: "preparing",
                      })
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
                  className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl text-xs h-10 gap-2 cursor-pointer"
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
                    className="w-full text-stone-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-xs h-9 gap-1.5 cursor-pointer"
                  >
                    <Ban className="size-3.5" />
                    {t("actions.cancelOrder")}
                  </Button>
                  {showCancelBox && (
                    <div className="space-y-2 pt-2 border-t border-stone-100">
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
                        className="w-full bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs cursor-pointer"
                      >
                        {t("actions.confirmCancellation")}
                      </Button>
                    </div>
                  )}
                </>
              )}

              {/* Print Invoice Action */}
              <Button
                type="button"
                onClick={handlePrintInvoice}
                variant="outline"
                className="w-full border-primary/30 text-primary hover:bg-primary/[0.06] rounded-xl text-xs h-10 gap-2 cursor-pointer font-semibold"
              >
                <Printer className="size-4" />
                {t("actions.printInvoice")}
              </Button>
            </div>
          </div>

          {driver && (
            <div className="bg-white rounded-2xl border border-indigo-200/80 p-4 sm:p-6 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Truck className="size-4 text-indigo-600" />
                {t("detail.assignedDriver")}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2.5 text-stone-700">
                  <User className="size-4 text-stone-400" />
                  <span className="font-semibold text-sm">{driver.name}</span>
                </div>
                {driver.phone && (
                  <a
                    href={`tel:${driver.phone}`}
                    className="flex items-center gap-2.5 text-indigo-600 hover:underline font-semibold"
                  >
                    <Phone className="size-4" />
                    <span dir="ltr">{driver.phone}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900">
              {t("detail.customerDetails")}
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-stone-700">
                <User className="size-4 text-stone-400" />
                <span className="font-semibold text-sm">
                  {order.customer?.name || tCommon("roles.user")}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-stone-700">
                <Phone className="size-4 text-stone-400" />
                {customerPhone ? (
                  <a
                    href={`tel:${customerPhone}`}
                    className="text-primary hover:underline font-semibold"
                    dir="ltr"
                  >
                    {customerPhone}
                  </a>
                ) : (
                  <span>{t("detail.noPhone")}</span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900">
              {t("detail.deliveryAddress")}
            </h3>
            <div className="space-y-2 text-xs text-stone-600">
              <div className="flex items-start gap-2">
                <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-stone-800 block">
                    {zoneDisplay}
                    {order.shippingAddress?.alias
                      ? ` (${order.shippingAddress.alias})`
                      : ""}
                  </span>
                  <p className="mt-1 text-stone-500">
                    {order.shippingAddress?.details || t("table.directDelivery")}
                  </p>
                  {(order.shippingAddress?.building ||
                    order.shippingAddress?.floor ||
                    order.shippingAddress?.apartment) && (
                    <span className="text-stone-400 block mt-1">
                      {t("detail.bldgFloorApt", {
                        building: order.shippingAddress.building || "—",
                        floor: order.shippingAddress.floor || "—",
                        apartment: order.shippingAddress.apartment || "—",
                      })}
                    </span>
                  )}
                  {order.shippingAddress?.landmark && (
                    <span className="text-stone-400 block mt-0.5">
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
                      className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 font-semibold transition-colors"
                    >
                      <MapPin className="size-3.5" />
                      {t("detail.openMap")}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Dedicated Printable Invoice / Receipt */}
      <section className="hidden print:block w-full max-w-[80mm] sm:max-w-[680px] mx-auto p-4 text-black bg-white">
        <div className="border-b-2 border-dashed border-stone-400 pb-4 mb-4 text-center space-y-1.5">
          <img
            src="/take-five-logo.jpg"
            alt={tNav("brandName")}
            className="h-14 mx-auto object-contain"
          />
          <h1 className="text-xl font-extrabold tracking-tight">
            {tNav("brandName")}
          </h1>
          <p className="text-xs text-stone-600">
            {t("table.orderPrefix")}
            {orderNumberText} &bull;{" "}
            {new Date(order.createdAt).toLocaleString(
              locale === "ar" ? "ar-EG" : undefined
            )}
          </p>
          <p className="text-xs font-semibold uppercase">
            {getStatusLabel(order.status)} &bull; {order.paymentMethodType}
          </p>
        </div>

        {/* Customer & Address Block */}
        <div className="border-b border-dashed border-stone-300 pb-3 mb-3 text-xs space-y-1">
          <div>
            <strong>{t("detail.customerDetails")}:</strong>{" "}
            {order.customer?.name || tCommon("roles.user")}
            {customerPhone ? ` (${customerPhone})` : ""}
          </div>
          <div>
            <strong>{t("detail.deliveryAddress")}:</strong> {zoneDisplay}
            {order.shippingAddress?.details
              ? ` - ${order.shippingAddress.details}`
              : ""}
          </div>
          {(order.shippingAddress?.building ||
            order.shippingAddress?.floor ||
            order.shippingAddress?.apartment) && (
            <div>
              {t("detail.bldgFloorApt", {
                building: order.shippingAddress.building || "—",
                floor: order.shippingAddress.floor || "—",
                apartment: order.shippingAddress.apartment || "—",
              })}
            </div>
          )}
          {order.shippingAddress?.landmark && (
            <div>
              {t("detail.landmark", {
                landmark: order.shippingAddress.landmark,
              })}
            </div>
          )}
          {driver && (
            <div>
              <strong>{t("detail.assignedDriver")}:</strong> {driver.name}
              {driver.phone ? ` (${driver.phone})` : ""}
            </div>
          )}
        </div>

        {/* Items Table */}
        <table className="w-full text-xs mb-3 border-collapse">
          <thead>
            <tr className="border-b border-stone-400 text-start">
              <th className="py-1.5 text-start font-bold">
                {t("detail.orderedDishes")}
              </th>
              <th className="py-1.5 text-center font-bold w-12">×</th>
              <th className="py-1.5 text-end font-bold w-24">
                {t("table.total")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {order.cartItems?.map((item, idx) => {
              const primaryName = pickLocalized(
                locale,
                item.title || item.name,
                item.titleAr || item.nameAr,
                "Dish"
              );
              return (
                <tr key={idx}>
                  <td className="py-2 align-top">
                    <div className="font-bold">{primaryName}</div>
                    {item.addons && item.addons.length > 0 && (
                      <div className="text-[10px] text-stone-600 mt-0.5">
                        {item.addons
                          .map(
                            (a) =>
                              `+${a.quantity}x ${pickLocalized(
                                locale,
                                a.nameEn,
                                a.nameAr,
                                "Extra"
                              )} (${a.price} ${currency})`
                          )
                          .join("، ")}
                      </div>
                    )}
                    {item.notes && (
                      <div className="text-[10px] text-stone-600 italic mt-0.5">
                        {t("detail.note", { note: item.notes })}
                      </div>
                    )}
                  </td>
                  <td className="py-2 text-center align-top font-semibold">
                    {item.quantity}
                  </td>
                  <td className="py-2 text-end align-top font-bold">
                    {(item.lineTotal ?? item.price * item.quantity).toLocaleString()}{" "}
                    {currency}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {order.notes && (
          <div className="border-t border-dashed border-stone-300 pt-2 pb-2 text-xs">
            <strong>{t("detail.orderNote")}</strong> {order.notes}
          </div>
        )}

        {/* Totals */}
        <div className="border-t-2 border-dashed border-stone-400 pt-3 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span>{t("detail.subtotal")}</span>
            <span>
              {order.subtotal?.toLocaleString()} {currency}
            </span>
          </div>
          {!!order.itemsDiscount && order.itemsDiscount > 0 && (
            <div className="flex justify-between">
              <span>{t("detail.promotionDiscount")}</span>
              <span>
                -{order.itemsDiscount.toLocaleString()} {currency}
              </span>
            </div>
          )}
          {order.couponDiscount > 0 && (
            <div className="flex justify-between">
              <span>
                {t("detail.couponDiscount", { code: order.couponCode || "" })}
              </span>
              <span>
                -{order.couponDiscount?.toLocaleString()} {currency}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span>{t("detail.deliveryFee")}</span>
            <span>
              {order.shippingPrice?.toLocaleString()} {currency}
            </span>
          </div>
          {order.taxPrice > 0 && (
            <div className="flex justify-between">
              <span>{t("detail.tax")}</span>
              <span>
                {order.taxPrice?.toLocaleString()} {currency}
              </span>
            </div>
          )}
          <div className="flex justify-between text-base font-extrabold pt-2 border-t border-stone-400">
            <span>{t("detail.totalAmount")}</span>
            <span>
              {order.totalOrderPrice?.toLocaleString()} {currency}
            </span>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-dashed border-stone-300 text-center text-[11px] text-stone-600">
          {tNav("brandName")} &mdash;{" "}
          {locale === "ar" ? "شكراً لطلبك، بالهناء والشفاء!" : "Thank you for your order!"}
        </div>
      </section>

      <DispatchDriverModal
        order={order}
        isOpen={showDispatchModal}
        onClose={() => setShowDispatchModal(false)}
      />
    </div>
  );
}
