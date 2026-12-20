"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
import { resolveImageUrl } from "@/lib/utils";

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const router = useRouter();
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

  if (isLoading) return <LoadingSpinner title="Loading order details..." />;
  if (isError || !order) return <GlobalError message="Failed to load order details" />;

  const driver =
    order.delivery && typeof order.delivery === "object" ? order.delivery : undefined;
  const mapUrl = getOrderMapUrl(order.shippingAddress);
  const canStaffCancel =
    order.status === "pending" ||
    order.status === "accepted" ||
    order.status === "preparing";
  const isVoid = order.status === "rejected" || order.status === "cancelled";

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={`Order #${order.orderNumber || order._id.slice(-5)}`}
        description={`Placed on ${new Date(order.createdAt).toLocaleString()} • Status: ${order.status}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/orders">
              <Button variant="outline" size="sm" className="rounded-xl gap-1 text-xs">
                <ChevronLeft className="size-4" />
                Back to Orders
              </Button>
            </Link>
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                disabled={deleteMutation.isPending}
                onClick={() => {
                  if (confirm("Delete this order permanently?")) {
                    deleteMutation.mutate(order._id, {
                      onSuccess: () => router.push("/orders"),
                    });
                  }
                }}
                className="rounded-xl gap-1 text-xs text-red-600 border-red-200 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="size-3.5" />
                Delete
              </Button>
            )}
          </div>
        }
      />

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-zinc-900">Ordered Dishes &amp; Items</h2>
            <div className="divide-y divide-zinc-100">
              {order.cartItems?.map((item, idx) => {
                const imgUrl = resolveImageUrl(item.imageCover);
                const itemName = item.title || item.name || "Take Five Dish";
                const itemNameAr = item.titleAr || item.nameAr;

                return (
                  <div key={idx} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="size-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center font-bold text-sm text-amber-800 shrink-0 overflow-hidden">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={itemName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          item.quantity + "x"
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-sm text-zinc-900 block">
                          {item.quantity}x {itemName}
                        </span>
                        {itemNameAr && (
                          <span className="text-xs text-zinc-400 block">{itemNameAr}</span>
                        )}
                        {item.color && (
                          <span className="text-[11px] text-zinc-500 block">
                            Option: {item.color}
                          </span>
                        )}
                        {item.addons && item.addons.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.addons.map((a, aIdx) => (
                              <span
                                key={aIdx}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 text-[11px] font-medium"
                              >
                                +{a.quantity}x {a.nameEn || a.nameAr || "Extra"} ({a.price} EGP)
                              </span>
                            ))}
                          </div>
                        )}
                        {item.notes && (
                          <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-1.5 inline-block">
                            Note: {item.notes}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-bold text-sm text-zinc-900">
                        {(item.lineTotal ?? item.price * item.quantity).toLocaleString()} EGP
                      </span>
                      <span className="text-xs text-zinc-400 block">
                        {item.quantity} &times; {item.price} EGP
                        {item.addonsTotal ? ` (+${item.addonsTotal} extras)` : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {order.notes && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900">
                <strong>Order Note:</strong> {order.notes}
              </div>
            )}

            {(order.rejectionReason || order.cancellationReason) && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <strong>
                  {order.rejectionReason
                    ? "Rejection Reason:"
                    : `Cancellation Reason${order.cancelledBy ? ` (${order.cancelledBy})` : ""}:`}
                </strong>{" "}
                {order.rejectionReason || order.cancellationReason}
              </div>
            )}

            <div className="pt-4 border-t border-zinc-100 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-500">
                <span>Subtotal</span>
                <span>{order.subtotal?.toLocaleString()} EGP</span>
              </div>
              {!!order.itemsDiscount && order.itemsDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Promotion Discount</span>
                  <span>-{order.itemsDiscount.toLocaleString()} EGP</span>
                </div>
              )}
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Discount ({order.couponCode})</span>
                  <span>-{order.couponDiscount?.toLocaleString()} EGP</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-500">
                <span>Delivery Fee</span>
                <span>{order.shippingPrice?.toLocaleString()} EGP</span>
              </div>
              {order.taxPrice > 0 && (
                <div className="flex justify-between text-zinc-500">
                  <span>Tax</span>
                  <span>{order.taxPrice?.toLocaleString()} EGP</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-zinc-900 pt-2 border-t border-zinc-200">
                <span>Total Amount</span>
                <span>{order.totalOrderPrice?.toLocaleString()} EGP</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-zinc-900">Order Status History</h2>
            <div className="space-y-3">
              {order.statusHistory && order.statusHistory.length > 0 ? (
                order.statusHistory.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className="size-2 rounded-full bg-brand-orange mt-1.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-zinc-800 uppercase tracking-wide">
                        {step.status}
                      </span>
                      {step.actor && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500 text-[10px] uppercase font-semibold">
                          {step.actor}
                        </span>
                      )}
                      <span className="text-zinc-400 ml-2">
                        {new Date(step.at).toLocaleString()}
                      </span>
                      {step.note && <p className="text-zinc-500 mt-0.5">{step.note}</p>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-400">
                  Current Status: <strong className="text-zinc-700">{order.status}</strong>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900">Kitchen Operations</h3>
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
                    Accept &amp; Send to Kitchen
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowRejectBox((v) => !v)}
                    className="w-full border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs h-10 gap-2 cursor-pointer"
                  >
                    <XCircle className="size-4" />
                    Reject Order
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
                        placeholder="Rejection reason..."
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
                        Confirm Rejection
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
                    Start Preparing
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowDispatchModal(true)}
                    className="w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50 rounded-xl text-xs h-10 gap-2 cursor-pointer"
                  >
                    <Truck className="size-4" />
                    Dispatch Driver Directly
                  </Button>
                </>
              )}

              {order.status === "preparing" && (
                <Button
                  onClick={() => setShowDispatchModal(true)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs h-10 gap-2 cursor-pointer"
                >
                  <Truck className="size-4" />
                  Assign Driver &amp; Dispatch
                </Button>
              )}

              {order.status === "on_the_way" && (
                <Button
                  onClick={() => deliverMutation.mutate(order._id)}
                  disabled={deliverMutation.isPending}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-10 gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="size-4" />
                  Mark Delivered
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
                    Cancel Order
                  </Button>
                  {showCancelBox && (
                    <div className="space-y-2 pt-2 border-t border-zinc-100">
                      <Input
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="Optional cancellation reason..."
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
                        Confirm Cancellation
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
                  Mark Order as Paid
                </Button>
              )}
            </div>
          </div>

          {driver && (
            <div className="bg-white rounded-2xl border border-indigo-200/80 p-6 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                <Truck className="size-4 text-indigo-600" />
                Assigned Delivery Driver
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
                    <span>{driver.phone}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900">Customer Details</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-zinc-700">
                <User className="size-4 text-zinc-400" />
                <span className="font-semibold text-sm">{order.customer?.name || "Customer"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-700">
                <Phone className="size-4 text-zinc-400" />
                {order.customer?.phone || order.shippingAddress?.phone ? (
                  <a
                    href={`tel:${order.customer?.phone || order.shippingAddress?.phone}`}
                    className="text-brand-orange hover:underline font-medium"
                  >
                    {order.customer?.phone || order.shippingAddress?.phone}
                  </a>
                ) : (
                  <span>No phone provided</span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900">Delivery Address</h3>
            <div className="space-y-2 text-xs text-zinc-600">
              <div className="flex items-start gap-2">
                <MapPin className="size-4 text-zinc-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-zinc-800 block">
                    {order.deliveryZone?.name || order.shippingAddress?.city || "Zone"}
                    {order.shippingAddress?.alias ? ` (${order.shippingAddress.alias})` : ""}
                  </span>
                  <p className="mt-1 text-zinc-500">
                    {order.shippingAddress?.details || "Direct customer delivery"}
                  </p>
                  {(order.shippingAddress?.building ||
                    order.shippingAddress?.floor ||
                    order.shippingAddress?.apartment) && (
                    <span className="text-zinc-400 block mt-1">
                      Bldg: {order.shippingAddress.building || "—"}, Floor:{" "}
                      {order.shippingAddress.floor || "—"}, Apt:{" "}
                      {order.shippingAddress.apartment || "—"}
                    </span>
                  )}
                  {order.shippingAddress?.landmark && (
                    <span className="text-zinc-400 block mt-0.5">
                      Landmark: {order.shippingAddress.landmark}
                    </span>
                  )}
                  {mapUrl && (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-orange underline block mt-1.5 font-semibold"
                    >
                      Open Map Location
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
