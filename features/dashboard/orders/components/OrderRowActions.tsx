"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Eye, Check, X, Truck, CreditCard, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useAcceptOrder,
  useRejectOrder,
  useUpdateOrderStatus,
  useMarkOrderDelivered,
  useMarkOrderPaid,
} from "../hooks/useOrders";
import { useSettings } from "@/features/dashboard/settings/hooks/useSettings";
import { ApiOrder } from "../types/order.types";
import { Input } from "@/components/ui/input";
import { DispatchDriverModal } from "./DispatchDriverModal";

export function OrderRowActions({ order }: { order: ApiOrder }) {
  const t = useTranslations("orders");
  const tCommon = useTranslations("common");

  const [showAcceptModal, setShowAcceptModal] = React.useState(false);
  const [showRejectModal, setShowRejectModal] = React.useState(false);
  const [showDispatchModal, setShowDispatchModal] = React.useState(false);
  const [eta, setEta] = React.useState(order.estimatedDeliveryMinutes ?? 45);
  const [rejectReason, setRejectReason] = React.useState("خارج نطاق التوصيل");

  const { data: settings } = useSettings(showRejectModal);
  const presetReasons = settings?.rejectionReasons || [];

  const acceptMutation = useAcceptOrder();
  const rejectMutation = useRejectOrder();
  const updateStatusMutation = useUpdateOrderStatus();
  const deliverMutation = useMarkOrderDelivered();
  const payMutation = useMarkOrderPaid();

  const handleAccept = () => {
    acceptMutation.mutate(
      { orderId: order._id, eta },
      { onSuccess: () => setShowAcceptModal(false) }
    );
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    rejectMutation.mutate(
      { orderId: order._id, reason: rejectReason.trim() },
      { onSuccess: () => setShowRejectModal(false) }
    );
  };

  const isVoid = order.status === "rejected" || order.status === "cancelled";

  return (
    <div className="flex items-center gap-1.5 justify-end">
      {/* View detail button */}
      <Link href={`/orders/${order._id}`}>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
          title={t("actions.viewDetails")}
        >
          <Eye className="size-4" />
        </Button>
      </Link>

      {/* Pending status: Quick Accept & Reject buttons */}
      {order.status === "pending" && (
        <>
          <Button
            size="sm"
            onClick={() => setShowAcceptModal(true)}
            className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs gap-1 cursor-pointer"
          >
            <Check className="size-3.5" />
            {t("actions.accept")}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowRejectModal(true)}
            className="h-8 px-2 text-red-600 hover:bg-red-50 rounded-lg text-xs gap-1 cursor-pointer"
          >
            <X className="size-3.5" />
            {t("actions.reject")}
          </Button>
        </>
      )}

      {/* Accepted status: Mark Preparing */}
      {order.status === "accepted" && (
        <Button
          size="sm"
          onClick={() =>
            updateStatusMutation.mutate({ orderId: order._id, status: "preparing" })
          }
          disabled={updateStatusMutation.isPending}
          className="h-8 px-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs gap-1 cursor-pointer"
        >
          <Clock className="size-3.5" />
          {t("actions.sendToKitchen")}
        </Button>
      )}

      {/* Preparing status: Assign Driver & Mark On The Way */}
      {order.status === "preparing" && (
        <Button
          size="sm"
          onClick={() => setShowDispatchModal(true)}
          className="h-8 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs gap-1 cursor-pointer"
        >
          <Truck className="size-3.5" />
          {t("actions.dispatchDriver")}
        </Button>
      )}

      {/* On the way: Mark Delivered */}
      {order.status === "on_the_way" && (
        <Button
          size="sm"
          onClick={() => deliverMutation.mutate(order._id)}
          disabled={deliverMutation.isPending}
          className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs gap-1 cursor-pointer"
        >
          <Check className="size-3.5" />
          {t("actions.markDelivered")}
        </Button>
      )}

      {/* Mark paid if unpaid and not rejected/cancelled */}
      {!order.isPaid && !isVoid && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => payMutation.mutate(order._id)}
          disabled={payMutation.isPending}
          className="size-8 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer"
          title={t("actions.markPaid")}
        >
          <CreditCard className="size-4" />
        </Button>
      )}

      {/* Dispatch Driver Modal */}
      <DispatchDriverModal
        order={order}
        isOpen={showDispatchModal}
        onClose={() => setShowDispatchModal(false)}
      />

      {/* Accept Modal */}
      {showAcceptModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl text-start">
            <h3 className="font-bold text-base text-zinc-900">
              {t("modals.acceptTitle", {
                number: order.orderNumber || order._id.slice(-4),
              })}
            </h3>
            <p className="text-xs text-zinc-500">{t("modals.acceptDesc")}</p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700">
                {t("modals.etaLabel")}
              </label>
              <Input
                type="number"
                min={5}
                max={300}
                value={eta}
                onChange={(e) => setEta(Number(e.target.value))}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAcceptModal(false)}
                className="rounded-xl cursor-pointer"
              >
                {tCommon("cancel")}
              </Button>
              <Button
                size="sm"
                onClick={handleAccept}
                disabled={acceptMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer"
              >
                {acceptMutation.isPending
                  ? t("modals.accepting")
                  : t("modals.confirmSend")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl text-start">
            <h3 className="font-bold text-base text-red-600">
              {t("modals.rejectTitle", {
                number: order.orderNumber || order._id.slice(-4),
              })}
            </h3>
            <p className="text-xs text-zinc-500">{t("modals.rejectDesc")}</p>
            {presetReasons.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {presetReasons.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRejectReason(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer transition-colors ${
                      rejectReason === preset
                        ? "bg-rose-50 border-rose-300 text-rose-700 font-semibold"
                        : "bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100"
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
              className="h-10 rounded-xl"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRejectModal(false)}
                className="rounded-xl cursor-pointer"
              >
                {tCommon("cancel")}
              </Button>
              <Button
                size="sm"
                onClick={handleReject}
                disabled={rejectMutation.isPending || !rejectReason.trim()}
                className="bg-red-600 hover:bg-red-700 text-white rounded-xl cursor-pointer"
              >
                {rejectMutation.isPending
                  ? t("modals.rejecting")
                  : t("actions.rejectOrder")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
