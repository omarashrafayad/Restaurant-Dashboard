"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Truck, Loader2, UserPlus, Phone } from "lucide-react";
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
import { useDeliveryDrivers } from "@/features/dashboard/users/hooks/useUsers";
import { useUpdateOrderStatus } from "../hooks/useOrders";
import { ApiOrder } from "../types/order.types";
import { cn } from "@/lib/utils";

interface DispatchDriverModalProps {
  order: ApiOrder;
  isOpen: boolean;
  onClose: () => void;
}

export function DispatchDriverModal({
  order,
  isOpen,
  onClose,
}: DispatchDriverModalProps) {
  const t = useTranslations("orders.modals");
  const tCommon = useTranslations("common");

  const { data: drivers = [], isLoading } = useDeliveryDrivers(isOpen);
  const updateStatusMutation = useUpdateOrderStatus();
  const [selectedDriverId, setSelectedDriverId] = React.useState("");

  React.useEffect(() => {
    if (isOpen && drivers.length > 0 && !selectedDriverId) {
      setSelectedDriverId(drivers[0]._id);
    }
  }, [isOpen, drivers, selectedDriverId]);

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
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()} size="md">
      <DialogContent onClose={onClose}>
        <DialogHeader
          icon={<Truck className="size-5 text-indigo-600" />}
          className="[&>div:first-child]:bg-indigo-50"
        >
          <DialogTitle>
            {t("dispatchTitle", {
              number: order.orderNumber || order._id.slice(-4),
            })}
          </DialogTitle>
          <DialogDescription>{t("dispatchDesc")}</DialogDescription>
        </DialogHeader>

        <DialogBody>
          {isLoading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-stone-500">
              <Loader2 className="size-4 animate-spin text-primary" />
              {t("loadingDrivers")}
            </div>
          ) : drivers.length === 0 ? (
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-2.5 text-xs text-amber-900">
              <p className="font-bold">{t("noDriversTitle")}</p>
              <p className="text-amber-800/80">{t("noDriversDesc")}</p>
              <Link
                href="/users/add"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
              >
                <UserPlus className="size-3.5" />
                {t("createDriverLink")}
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {drivers.map((driver) => {
                const selected = selectedDriverId === driver._id;
                return (
                  <button
                    key={driver._id}
                    type="button"
                    onClick={() => setSelectedDriverId(driver._id)}
                    className={cn(
                      "w-full p-3 rounded-xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer",
                      selected
                        ? "bg-primary/[0.06] border-primary ring-2 ring-primary/15"
                        : "bg-white border-stone-200 hover:bg-stone-50"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          "size-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0",
                          selected
                            ? "bg-primary text-white"
                            : "bg-stone-100 text-stone-700 border border-stone-200"
                        )}
                      >
                        {driver.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-sm text-stone-900 block truncate">
                          {driver.name}
                        </span>
                        <span
                          className="text-xs text-stone-500 flex items-center gap-1 truncate"
                          dir="ltr"
                        >
                          <Phone className="size-3 shrink-0" />
                          {driver.phone || driver.email}
                        </span>
                      </div>
                    </div>
                    <div
                      className={cn(
                        "size-4.5 rounded-full border-2 flex items-center justify-center shrink-0",
                        selected ? "border-primary" : "border-stone-300"
                      )}
                    >
                      {selected && (
                        <span className="size-2 rounded-full bg-primary" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {tCommon("cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleDispatch}
            disabled={!selectedDriverId || updateStatusMutation.isPending}
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white gap-1.5"
          >
            {updateStatusMutation.isPending ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                {t("dispatching")}
              </>
            ) : (
              <>
                <Truck className="size-3.5" />
                {t("assignDispatchBtn")}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
