"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Eye,
  Check,
  X,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  useAcceptOrder,
  useRejectOrder,
  useUpdateOrderStatus,
  useMarkOrderDelivered,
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

  return (
    <div className="flex items-center gap-1.5 justify-end">
      <Link href={`/orders/${order._id}`}>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-lg text-stone-500 hover:text-primary hover:bg-primary/[0.07] cursor-pointer"
          title={t("actions.viewDetails")}
        >
          <Eye className="size-4" />
        </Button>
      </Link>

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

      {order.status === "accepted" && (
        <Button
          size="sm"
          onClick={() =>
            updateStatusMutation.mutate({
              orderId: order._id,
              status: "preparing",
            })
          }
          disabled={updateStatusMutation.isPending}
          className="h-8 px-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs gap-1 cursor-pointer"
        >
          <Clock className="size-3.5" />
          {t("actions.sendToKitchen")}
        </Button>
      )}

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

      {/* Dispatch Driver Modal */}
      <DispatchDriverModal
        order={order}
        isOpen={showDispatchModal}
        onClose={() => setShowDispatchModal(false)}
      />

      {/* Accept Modal */}
      <Dialog open={showAcceptModal} onOpenChange={setShowAcceptModal} size="sm">
        <DialogContent onClose={() => setShowAcceptModal(false)}>
          <DialogHeader
            icon={<CheckCircle2 className="size-5 text-emerald-600" />}
            className="[&>div:first-child]:bg-emerald-50"
          >
            <DialogTitle>
              {t("modals.acceptTitle", {
                number: order.orderNumber || order._id.slice(-4),
              })}
            </DialogTitle>
            <DialogDescription>{t("modals.acceptDesc")}</DialogDescription>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">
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
          </DialogBody>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAcceptModal(false)}
              className="w-full sm:w-auto"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              size="sm"
              onClick={handleAccept}
              disabled={acceptMutation.isPending}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {acceptMutation.isPending
                ? t("modals.accepting")
                : t("modals.confirmSend")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal} size="sm">
        <DialogContent onClose={() => setShowRejectModal(false)}>
          <DialogHeader
            icon={<XCircle className="size-5 text-red-600" />}
            className="[&>div:first-child]:bg-red-50"
          >
            <DialogTitle className="text-red-700">
              {t("modals.rejectTitle", {
                number: order.orderNumber || order._id.slice(-4),
              })}
            </DialogTitle>
            <DialogDescription>{t("modals.rejectDesc")}</DialogDescription>
          </DialogHeader>

          <DialogBody>
            {presetReasons.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {presetReasons.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRejectReason(preset)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs border cursor-pointer transition-all ${
                      rejectReason === preset
                        ? "bg-rose-50 border-rose-300 text-rose-700 font-semibold"
                        : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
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
          </DialogBody>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRejectModal(false)}
              className="w-full sm:w-auto"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              size="sm"
              onClick={handleReject}
              disabled={rejectMutation.isPending || !rejectReason.trim()}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white"
            >
              {rejectMutation.isPending
                ? t("modals.rejecting")
                : t("actions.rejectOrder")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
