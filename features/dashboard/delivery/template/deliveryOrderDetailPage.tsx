"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ChevronLeft,
  CheckCircle2,
  MapPin,
  Navigation,
  User,
  Phone,
  Banknote,
  Store,
  Loader2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import {
  useOrder,
  useMarkOrderDelivered,
} from "@/features/dashboard/orders/hooks/useOrders";
import { getOrderMapUrl } from "@/features/dashboard/orders/types/order.types";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import GlobalError from "@/components/shared/globalerror";
import { pickLocalized } from "@/i18n/config";
import { resolveImageUrl } from "@/lib/utils";

export default function DeliveryOrderDetailPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const locale = useLocale();
  const t = useTranslations("delivery");
  const tOrders = useTranslations("orders");
  const tCommon = useTranslations("common");
  const currency = tCommon("currency");

  const { data: order, isLoading, isError } = useOrder(orderId);
  const deliverMutation = useMarkOrderDelivered();

  if (isLoading) return <LoadingSpinner title={tOrders("loadingDetail")} />;
  if (isError || !order) {
    return <GlobalError message={t("notFound")} />;
  }

  const customerPhone = order.customer?.phone || order.shippingAddress?.phone;
  const mapUrl = getOrderMapUrl(order.shippingAddress);
  const isCashDue = order.paymentMethodType === "cash" && !order.isPaid;

  const getStatusLabel = (status: string) => {
    const known = ["pending", "accepted", "preparing", "on_the_way", "delivered", "rejected", "cancelled"];
    return known.includes(status) ? tOrders(`statuses.${status}` as any) : status;
  };

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={t("detailTitle", {
          number: order.orderNumber || order._id.slice(-5),
        })}
        description={tOrders("detail.placedOn", {
          date: new Date(order.createdAt).toLocaleString(locale === "ar" ? "ar-EG" : undefined),
          status: getStatusLabel(order.status),
        })}
        actions={
          <Link href="/delivery">
            <Button variant="outline" size="sm" className="rounded-xl gap-1 text-xs">
              <ChevronLeft className="size-4 rtl:rotate-180" />
              {t("backToDeliveries")}
            </Button>
          </Link>
        }
      />

      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-6xl w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Items & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-zinc-900">{t("orderItems")}</h2>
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
                            {tOrders("detail.note", { note: item.notes })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <span className="font-bold text-sm text-zinc-900">
                        {(item.lineTotal ?? item.price * item.quantity).toLocaleString()} {currency}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {order.notes && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900">
                <strong>{t("customerNote")}</strong> {order.notes}
              </div>
            )}

            <div className="pt-4 border-t border-zinc-100 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-500">
                <span>{tOrders("detail.subtotal")}</span>
                <span>{order.subtotal?.toLocaleString()} {currency}</span>
              </div>
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>{tOrders("detail.couponDiscount", { code: order.couponCode || "" })}</span>
                  <span>-{order.couponDiscount?.toLocaleString()} {currency}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-500">
                <span>{tOrders("detail.deliveryFee")}</span>
                <span>{order.shippingPrice?.toLocaleString()} {currency}</span>
              </div>
              {order.taxPrice > 0 && (
                <div className="flex justify-between text-zinc-500">
                  <span>{tOrders("detail.tax")}</span>
                  <span>{order.taxPrice?.toLocaleString()} {currency}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-zinc-900 pt-2 border-t border-zinc-200">
                <span>{tOrders("detail.totalAmount")}</span>
                <span>{order.totalOrderPrice?.toLocaleString()} {currency}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-zinc-900">{t("statusTimeline")}</h2>
            <div className="space-y-3">
              {order.statusHistory && order.statusHistory.length > 0 ? (
                order.statusHistory.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className="size-2 rounded-full bg-brand-orange mt-1.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-zinc-800 uppercase tracking-wide">
                        {getStatusLabel(step.status)}
                      </span>
                      <span className="text-zinc-400 ms-2">
                        {new Date(step.at).toLocaleString(locale === "ar" ? "ar-EG" : undefined)}
                      </span>
                      {step.note && <p className="text-zinc-500 mt-0.5">{step.note}</p>}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-zinc-400">{getStatusLabel(order.status)}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Action + Customer + Address + Restaurant */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900">{t("deliveryAction")}</h3>
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                isCashDue
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <Banknote className="size-4 shrink-0" />
              <div>
                <span className="font-bold block">
                  {isCashDue
                    ? t("collectCashAmount", {
                        amount: order.totalOrderPrice?.toLocaleString() ?? 0,
                      })
                    : t("alreadyPaid")}
                </span>
                <span className="opacity-80">
                  {t("paymentMethod", { method: order.paymentMethodType?.toUpperCase() })}
                </span>
              </div>
            </div>

            {order.status === "on_the_way" ? (
              <Button
                onClick={() => {
                  if (
                    confirm(
                      isCashDue
                        ? t("confirmDeliverPromptCash", { amount: order.totalOrderPrice })
                        : t("confirmDeliverPromptPaid")
                    )
                  ) {
                    deliverMutation.mutate(order._id);
                  }
                }}
                disabled={deliverMutation.isPending}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold h-11 gap-2 cursor-pointer"
              >
                {deliverMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {t("markingDelivered")}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-4" />
                    {t("markOrderDelivered")}
                  </>
                )}
              </Button>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold text-center border border-emerald-200">
                {getStatusLabel(order.status)}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-zinc-900">{t("customerContact")}</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5 text-zinc-800">
                <User className="size-4 text-zinc-400" />
                <span className="font-semibold text-sm">
                  {order.customer?.name || tCommon("roles.user")}
                </span>
              </div>
              {customerPhone && (
                <a
                  href={`tel:${customerPhone}`}
                  className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-brand-orange/10 text-brand-orange font-bold hover:bg-brand-orange/20 transition-colors"
                >
                  <Phone className="size-4" />
                  <span dir="ltr">{t("callCustomer", { phone: customerPhone })}</span>
                </a>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-zinc-900">{tOrders("detail.deliveryAddress")}</h3>
            <div className="flex items-start gap-2 text-xs text-zinc-600">
              <MapPin className="size-4 text-brand-orange shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-zinc-900 block">
                  {pickLocalized(
                    locale,
                    order.deliveryZone?.name || order.shippingAddress?.city,
                    order.deliveryZone?.nameAr || order.shippingAddress?.cityAr,
                    tOrders("table.directDelivery")
                  )}
                  {order.shippingAddress?.alias ? ` (${order.shippingAddress.alias})` : ""}
                </span>
                <p>{order.shippingAddress?.details || tOrders("table.directDelivery")}</p>
                {(order.shippingAddress?.building ||
                  order.shippingAddress?.floor ||
                  order.shippingAddress?.apartment) && (
                  <span className="text-zinc-500 block">
                    {tOrders("detail.bldgFloorApt", {
                      building: order.shippingAddress.building || "—",
                      floor: order.shippingAddress.floor || "—",
                      apartment: order.shippingAddress.apartment || "—",
                    })}
                  </span>
                )}
                {order.shippingAddress?.landmark && (
                  <span className="text-zinc-500 block">
                    {tOrders("detail.landmark", {
                      landmark: order.shippingAddress.landmark,
                    })}
                  </span>
                )}
              </div>
            </div>
            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 font-bold text-xs hover:bg-sky-100 transition-colors"
              >
                <Navigation className="size-4" />
                {t("navigateMaps")}
              </a>
            )}
          </div>

          {order.restaurant?.phone && (
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                <Store className="size-4 text-brand-orange" />
                {t("restaurantSupport")}
              </h3>
              <p className="text-xs text-zinc-500">
                {t("restaurantSupportDesc", {
                  name: pickLocalized(locale, order.restaurant.nameEn, order.restaurant.nameAr, "Take Five"),
                })}
              </p>
              <a
                href={`tel:${order.restaurant.phone}`}
                className="inline-flex items-center gap-2 text-xs font-bold text-zinc-800 hover:text-brand-orange"
              >
                <Phone className="size-3.5" />
                <span dir="ltr">{order.restaurant.phone}</span>
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
