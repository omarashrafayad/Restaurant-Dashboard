"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutGrid, ShoppingBag, UtensilsCrossed, Settings, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileMenu() {
  const [isOpen, setIsOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-zinc-200">
      <div className="flex items-center gap-2.5">
        <img
          src="/take-five-logo.jpg"
          alt="Take Five"
          className="size-8 object-contain rounded-lg"
        />
        <span className="font-bold text-sm text-zinc-900">Take Five</span>
      </div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
      >
        {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {isOpen && (
        <div className="fixed inset-x-0 top-16 bg-white border-b border-zinc-200 p-4 shadow-xl z-50 flex flex-col gap-2">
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
            Products & Menu
          </Link>
          <Link
            href="/reports"
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
          >
            <BarChart3 className="size-4 text-zinc-500" />
            Sales & Reports
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 text-sm font-medium"
          >
            <Settings className="size-4 text-zinc-500" />
            Settings
          </Link>
        </div>
      )}
    </div>
  );
}
