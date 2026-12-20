"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LayoutGrid,
  ShoppingBag,
  UtensilsCrossed,
  PlusCircle,
  Settings,
  BarChart3,
  Truck,
  Bell,
  Users,
} from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";

export function MobileMenu() {
  const [isOpen, setIsOpen] = React.useState(false);
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isDelivery = user?.role?.toLowerCase() === "delivery";

  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-zinc-200 sticky top-0 z-40">
      <Link
        href={isDelivery ? "/delivery" : "/overview"}
        className="flex items-center gap-2.5"
      >
        <img
          src="/take-five-logo.jpg"
          alt="Take Five"
          className="size-8 object-contain rounded-lg"
        />
        <div className="flex flex-col">
          <span className="font-bold text-sm text-zinc-900 leading-tight">Take Five</span>
          <span className="text-[10px] font-semibold text-brand-orange">
            {isDelivery ? "Delivery Portal" : "Restaurant Admin"}
          </span>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
      >
        {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {isOpen && (
        <div className="fixed inset-x-0 top-16 bg-white border-b border-zinc-200 p-4 shadow-xl z-50 flex flex-col gap-1.5">
          {isDelivery ? (
            <>
              <Link
                href="/delivery"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <Truck className="size-4 text-brand-orange" />
                My Deliveries
              </Link>
              <Link
                href="/notifications"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <Bell className="size-4 text-zinc-500" />
                Notifications
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/overview"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <LayoutGrid className="size-4 text-zinc-500" />
                Overview
              </Link>
              <Link
                href="/orders"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <ShoppingBag className="size-4 text-zinc-500" />
                Orders
              </Link>
              <Link
                href="/products"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <UtensilsCrossed className="size-4 text-zinc-500" />
                Products &amp; Menu
              </Link>
              <Link
                href="/addons"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <PlusCircle className="size-4 text-zinc-500" />
                Addons &amp; Extras
              </Link>
              <Link
                href="/users"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <Users className="size-4 text-zinc-500" />
                Users &amp; Drivers
              </Link>
              <Link
                href="/reports"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <BarChart3 className="size-4 text-zinc-500" />
                Sales &amp; Reports
              </Link>
              <Link
                href="/settings"
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
              >
                <Settings className="size-4 text-zinc-500" />
                Settings
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
