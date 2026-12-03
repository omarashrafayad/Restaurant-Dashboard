"use client";

import Link from "next/link";
import { UtensilsCrossed, Plus, Ticket, MapPin, Bell, Settings } from "lucide-react";

export function OverviewQuickActions() {
  const actions = [
    {
      title: "Add Product",
      description: "Create a new dish or menu item",
      href: "/products/add",
      icon: Plus,
      color: "bg-amber-500 text-white",
    },
    {
      title: "Menu Items",
      description: "Manage catalog & pricing",
      href: "/products",
      icon: UtensilsCrossed,
      color: "bg-zinc-900 text-white",
    },
    {
      title: "Active Deals",
      description: "Promotions & discount offers",
      href: "/promotions",
      icon: Ticket,
      color: "bg-emerald-600 text-white",
    },
    {
      title: "Delivery Zones",
      description: "Fees & delivery coverage",
      href: "/delivery-zones",
      icon: MapPin,
      color: "bg-sky-600 text-white",
    },
    {
      title: "Push Notification",
      description: "Send announcement to customers",
      href: "/notifications",
      icon: Bell,
      color: "bg-indigo-600 text-white",
    },
    {
      title: "Store Settings",
      description: "Opening hours & contact details",
      href: "/settings",
      icon: Settings,
      color: "bg-zinc-700 text-white",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {actions.map((act) => {
        const Icon = act.icon;
        return (
          <Link
            key={act.title}
            href={act.href}
            className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:shadow-sm hover:border-brand-orange/40 transition-all flex flex-col gap-2 group cursor-pointer"
          >
            <div className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${act.color} group-hover:scale-105 transition-transform`}>
              <Icon className="size-4" />
            </div>
            <div className="mt-1">
              <span className="font-bold text-xs text-zinc-900 group-hover:text-brand-orange transition-colors block">
                {act.title}
              </span>
              <span className="text-[11px] text-zinc-400 line-clamp-1">
                {act.description}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
