"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  UtensilsCrossed,
  Plus,
  Ticket,
  MapPin,
  Bell,
  Settings,
} from "lucide-react";

export function OverviewQuickActions() {
  const t = useTranslations("overview.quickActions");

  const actions = [
    {
      title: t("addProduct"),
      description: t("addProductDesc"),
      href: "/products/add",
      icon: Plus,
      color: "bg-primary text-white shadow-primary/25",
    },
    {
      title: t("menuItems"),
      description: t("menuItemsDesc"),
      href: "/products",
      icon: UtensilsCrossed,
      color: "bg-stone-900 text-white shadow-stone-900/20",
    },
    {
      title: t("activeDeals"),
      description: t("activeDealsDesc"),
      href: "/promotions",
      icon: Ticket,
      color: "bg-amber-500 text-white shadow-amber-500/25",
    },
    {
      title: t("deliveryZones"),
      description: t("deliveryZonesDesc"),
      href: "/delivery-zones",
      icon: MapPin,
      color: "bg-sky-600 text-white shadow-sky-600/25",
    },
    {
      title: t("pushNotification"),
      description: t("pushNotificationDesc"),
      href: "/notifications",
      icon: Bell,
      color: "bg-emerald-600 text-white shadow-emerald-600/25",
    },
    {
      title: t("storeSettings"),
      description: t("storeSettingsDesc"),
      href: "/settings",
      icon: Settings,
      color: "bg-stone-700 text-white shadow-stone-700/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {actions.map((act) => {
        const Icon = act.icon;
        return (
          <Link
            key={act.href}
            href={act.href}
            className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs hover:shadow-md hover:border-primary/35 hover:-translate-y-0.5 transition-all flex flex-col gap-2.5 group cursor-pointer"
          >
            <div
              className={`size-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${act.color} group-hover:scale-105 transition-transform`}
            >
              <Icon className="size-4.5" />
            </div>
            <div>
              <span className="font-bold text-xs text-stone-900 group-hover:text-primary transition-colors block">
                {act.title}
              </span>
              <span className="text-[11px] text-stone-400 line-clamp-1 mt-0.5">
                {act.description}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
