"use client";

import * as React from "react";
import Link from "next/link";
import { Truck, X, Loader2, UserPlus, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeliveryDrivers } from "@/features/dashboard/users/hooks/useUsers";
import { useUpdateOrderStatus } from "../hooks/useOrders";
import { ApiOrder } from "../types/order.types";
import { cn } from "@/lib/utils";

interface DispatchDriverModalProps {
  order: ApiOrder;
  isOpen: boolean;
  onClose: () => void;
}

export function DispatchDriverModal({ order, isOpen, onClose }: DispatchDriverModalProps) {
  const { data: drivers = [], isLoading } = useDeliveryDrivers(isOpen);
  const updateStatusMutation = useUpdateOrderStatus();
  const [selectedDriverId, setSelectedDriverId] = React.useState("");

  React.useEffect(() => {
    if (isOpen && drivers.length > 0 && !selectedDriverId) {
      setSelectedDriverId(drivers[0]._id);
    }
  }, [isOpen, drivers, selectedDriverId]);

  if (!isOpen) return null;

  const handleDispatch = () => {
    if (!selectedDriverId) return;
    updateStatusMutation.mutate(
      {
        orderId: order._id,
        status: "on_the_way",
        deliveryId: selectedDriverId,
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl text-left">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
          <h3 className="font-bold text-base text-zinc-900 flex items-center gap-2">
            <Truck className="size-4 text-indigo-600" />
            Dispatch Order #{order.orderNumber || order._id.slice(-4)}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-500">
          Assign an active delivery driver to take this order on the way. The order will appear immediately in the driver&apos;s portal.
        </p>

        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <Loader2 className="size-4 animate-spin" />
            Loading delivery drivers...
          </div>
        ) : drivers.length === 0 ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5 text-xs text-amber-900">
            <p className="font-semibold">No active delivery drivers found.</p>
            <p className="text-amber-800/80">
              Create a user account with the <strong>Delivery Driver</strong> role first so you can assign orders.
            </p>
            <Link
              href="/users/add"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 font-semibold text-brand-orange hover:underline"
            >
              <UserPlus className="size-3.5" />
              Create Delivery Driver Account
            </Link>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {drivers.map((driver) => {
              const selected = selectedDriverId === driver._id;
              return (
                <button
                  key={driver._id}
                  type="button"
                  onClick={() => setSelectedDriverId(driver._id)}
                  className={cn(
                    "w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer",
                    selected
                      ? "bg-indigo-50/70 border-indigo-500 ring-1 ring-indigo-500/20"
                      : "bg-white border-zinc-200 hover:bg-zinc-50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "size-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0",
                        selected
                          ? "bg-indigo-600 text-white"
                          : "bg-sky-50 text-sky-700 border border-sky-200"
                      )}
                    >
                      {driver.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <span className="font-semibold text-sm text-zinc-900 block">
                        {driver.name}
                      </span>
                      <span className="text-xs text-zinc-500 flex items-center gap-1">
                        <Phone className="size-3" />
                        {driver.phone || driver.email}
                      </span>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "size-4 rounded-full border-2 flex items-center justify-center",
                      selected ? "border-indigo-600" : "border-zinc-300"
                    )}
                  >
                    {selected && <span className="size-2 rounded-full bg-indigo-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-xl cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleDispatch}
            disabled={!selectedDriverId || updateStatusMutation.isPending}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer gap-1.5"
          >
            {updateStatusMutation.isPending ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Dispatching...
              </>
            ) : (
              <>
                <Truck className="size-3.5" />
                Assign & Dispatch
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
