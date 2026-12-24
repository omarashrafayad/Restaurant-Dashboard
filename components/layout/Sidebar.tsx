"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { SidebarNav } from "./SidebarNav";

export function Sidebar() {
  const t = useTranslations("nav");
  const user = useAuthStore((s) => s.user);
  const isDelivery = user?.role?.toLowerCase() === "delivery";

  // Collapse automatically on medium/tablet screens (md..lg), expanded on desktop (lg+)
  const [collapsed, setCollapsed] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setCollapsed(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <aside
      className={cn(
        "hidden md:flex h-screen sticky top-0 flex-col justify-between bg-white border-e border-stone-200/80 select-none z-30 transition-[width] duration-200 ease-out shrink-0",
        collapsed ? "w-[78px]" : "w-[268px]"
      )}
    >
      {/* Top: Brand Logo & Collapse Toggle */}
      <div
        className={cn(
          "flex items-center border-b border-stone-100 shrink-0",
          collapsed ? "flex-col gap-2 py-3.5 px-2" : "justify-between px-4 py-4"
        )}
      >
        <Link
          href={isDelivery ? "/delivery" : "/overview"}
          className={cn(
            "flex items-center gap-3 group min-w-0",
            collapsed && "justify-center"
          )}
        >
          <div className="size-11 rounded-2xl bg-white border border-stone-200/90 shadow-xs p-1 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors">
            <img
              src="/take-five-logo.jpg"
              alt={t("brandName")}
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[15px] text-stone-900 tracking-tight leading-tight truncate">
                {t("brandName")}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary mt-0.5 truncate">
                <span className="size-1.5 rounded-full bg-brand-gold shrink-0" />
                {isDelivery ? t("deliveryPortal") : t("restaurantAdmin")}
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="size-8 rounded-xl border border-stone-200/80 bg-stone-50/80 text-stone-500 hover:text-primary hover:border-primary/30 hover:bg-primary/[0.06] flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4 rtl:rotate-180" />
          ) : (
            <PanelLeftClose className="size-4 rtl:rotate-180" />
          )}
        </button>
      </div>

      {/* Scrollable Navigation Body */}
      <div
        className={cn(
          "flex-1 overflow-y-auto overscroll-contain py-4",
          collapsed ? "px-2" : "px-3"
        )}
      >
        <SidebarNav collapsed={collapsed} />
      </div>

      {/* Bottom Status Card */}
      <div
        className={cn(
          "border-t border-stone-100 shrink-0",
          collapsed ? "p-2.5 flex justify-center" : "p-3.5"
        )}
      >
        {collapsed ? (
          <div
            title={isDelivery ? t("driverOnline") : t("kitchenOnline")}
            className="size-10 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center"
          >
            <span className="size-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        ) : (
          <div className="px-3 py-2.5 rounded-xl bg-stone-50/90 border border-stone-200/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative flex size-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500" />
              </span>
              <span className="text-xs font-semibold text-stone-700 truncate">
                {isDelivery ? t("driverOnline") : t("kitchenOnline")}
              </span>
            </div>
            <span className="text-[10px] font-bold text-stone-400 bg-white px-1.5 py-0.5 rounded-md border border-stone-200/70 shrink-0">
              v2.0
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
