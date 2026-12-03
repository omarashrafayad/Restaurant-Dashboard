"use client";

import * as React from "react";
import Link from "next/link";
import {
  Eye,
  Check,
  X,
  Truck,
  CreditCard,
  Trash2,
  Clock,
  MoreVertical,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useAcceptOrder,
  useRejectOrder,
  useUpdateOrderStatus,
  useMarkOrderDelivered,
  useMarkOrderPaid,
  useDeleteOrder,
} from "../hooks/useOrders";
import { ApiOrder, OrderStatus } from "../types/order.types";
import { Input } from "@/components/ui/input";

export function OrderRowActions({ order }: { order: ApiOrder }) {
  const [showAcceptModal, setShowAcceptModal] = React.useState(false);
  const [showRejectModal, setShowRejectModal] = React.useState(false);
  const [eta, setEta] = React.useState(45);
  const [rejectReason, setRejectReason] = React.useState("Fully booked at the moment");

  const acceptMutation = useAcceptOrder();
  const rejectMutation = useRejectOrder();
  const updateStatusMutation = useUpdateOrderStatus();
  const deliverMutation = useMarkOrderDelivered();
  const payMutation = useMarkOrderPaid();
  const deleteMutation = useDeleteOrder();

  const handleAccept = () => {
    acceptMutation.mutate(
      { orderId: order._id, eta },
      { onSuccess: () => setShowAcceptModal(false) }
    );
  };

  const handleReject = () => {
    rejectMutation.mutate(
      { orderId: order._id, reason: rejectReason },
      { onSuccess: () => setShowRejectModal(false) }
    );
  };

  return (
    <div className="flex items-center gap-1.5 justify-end">
      {/* View detail button */}
      <Link href={`/orders/${order._id}`}>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
          title="View Details"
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
            Accept
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowRejectModal(true)}
            className="h-8 px-2 text-red-600 hover:bg-red-50 rounded-lg text-xs gap-1 cursor-pointer"
          >
            <X className="size-3.5" />
            Reject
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
          Send to Kitchen
        </Button>
      )}

      {/* Preparing status: Mark On The Way */}
      {order.status === "preparing" && (
        <Button
          size="sm"
          onClick={() =>
            updateStatusMutation.mutate({ orderId: order._id, status: "on_the_way" })
          }
          disabled={updateStatusMutation.isPending}
          className="h-8 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs gap-1 cursor-pointer"
        >
          <Truck className="size-3.5" />
          Dispatch Driver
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
          Mark Delivered
        </Button>
      )}

      {/* Mark paid if unpaid */}
      {!order.isPaid && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => payMutation.mutate(order._id)}
          disabled={payMutation.isPending}
          className="size-8 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer"
          title="Mark as Paid"
        >
          <CreditCard className="size-4" />
        </Button>
      )}

      {/* Accept Modal */}
      {showAcceptModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-base text-zinc-900">
              Accept Order #{order.orderNumber || order._id.slice(-4)}
            </h3>
            <p className="text-xs text-zinc-500">
              Set estimated preparation & delivery time for the customer:
            </p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700">
                Estimated Delivery (Minutes)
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
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAccept}
                disabled={acceptMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer"
              >
                {acceptMutation.isPending ? "Accepting..." : "Confirm & Send"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-base text-red-600">
              Reject Order #{order.orderNumber || order._id.slice(-4)}
            </h3>
            <p className="text-xs text-zinc-500">
              Provide reason for rejecting this order (visible to customer):
            </p>
            <Input
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Kitchen fully booked"
              className="h-10 rounded-xl"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRejectModal(false)}
                className="rounded-xl cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleReject}
                disabled={rejectMutation.isPending}
                className="bg-red-600 hover:bg-red-700 text-white rounded-xl cursor-pointer"
              >
                {rejectMutation.isPending ? "Rejecting..." : "Reject Order"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
