"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutGrid,
  ShoppingBag,
  UtensilsCrossed,
  Tags,
  PlusCircle,
  Ticket,
  Percent,
  MapPin,
  Star,
  Bell,
  BarChart3,
  Users,
  Settings,
  ChevronRight,
  ChevronDown,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";

export function Sidebar() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const user = useAuthStore((s) => s.user);
  const role = user?.role?.toLowerCase();
  const isDelivery = role === "delivery";
  const isAdmin = role === "admin";

  const isDeliveryRoute = pathname.startsWith("/delivery") && !pathname.startsWith("/delivery-zones");
  const isOverviewActive = pathname === "/" || pathname === "/overview";
  const isOrdersActive = pathname.startsWith("/orders");
  const isProductsRoute = pathname.startsWith("/products");
  const isCategoriesRoute = pathname.startsWith("/categories");
  const isAddonsRoute = pathname.startsWith("/addons");

  const isPromotionsActive = pathname.startsWith("/promotions");
  const isCouponsActive = pathname.startsWith("/coupons");

  const isDeliveryZonesActive = pathname.startsWith("/delivery-zones");
  const isReviewsActive = pathname.startsWith("/reviews");
  const isNotificationsActive = pathname.startsWith("/notifications");

  const isReportsActive = pathname.startsWith("/reports");
  const isUsersRoute = pathname.startsWith("/users");
  const isSettingsActive = pathname.startsWith("/settings");

  const [productsExpanded, setProductsExpanded] = React.useState<boolean>(
    isProductsRoute || false
  );
  const [usersExpanded, setUsersExpanded] = React.useState<boolean>(
    isUsersRoute || false
  );

  const activeLinkClass =
    "bg-[#FFF9F2] text-[#D97706] font-semibold border-s-2 border-[#FFB543] ps-2.5 shadow-2xs";
  const inactiveLinkClass = "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50";

  return (
    <aside className="hidden md:flex w-64 min-w-[16rem] h-screen sticky top-0 flex-col justify-between bg-white border-e border-zinc-200/80 px-4 py-5 select-none z-30 overflow-y-auto">
      {/* Top: Brand Logo */}
      <div className="flex flex-col gap-6">
        <Link
          href={isDelivery ? "/delivery" : "/overview"}
          className="flex items-center gap-3 px-2 group"
        >
          <div className="size-11 flex items-center bg-transparent justify-center shrink-0">
            <img
              src="/take-five-logo.jpg"
              alt={t("brandName")}
              className="w-full h-full object-contain rounded-xl shadow-2xs group-hover:scale-105 transition-transform"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base text-zinc-900 tracking-tight leading-tight">
              {t("brandName")}
            </span>
            <span className="text-xs text-brand-orange font-medium">
              {isDelivery ? t("deliveryPortal") : t("restaurantAdmin")}
            </span>
          </div>
        </Link>

        {/* Navigation Section */}
        {isDelivery ? (
          <div>
            <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
              {t("sections.deliveryDriver")}
            </div>
            <nav className="flex flex-col gap-1">
              <Link
                href="/delivery"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isDeliveryRoute ? activeLinkClass : inactiveLinkClass
                )}
              >
                <div className="flex items-center gap-3">
                  <Truck
                    className={cn(
                      "size-[18px] transition-colors",
                      isDeliveryRoute
                        ? "text-brand-orange"
                        : "text-zinc-400 group-hover:text-zinc-600"
                    )}
                  />
                  <span>{t("myDeliveries")}</span>
                </div>
                <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  {t("live")}
                </span>
              </Link>

              <Link
                href="/notifications"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isNotificationsActive ? activeLinkClass : inactiveLinkClass
                )}
              >
                <div className="flex items-center gap-3">
                  <Bell
                    className={cn(
                      "size-[18px] transition-colors",
                      isNotificationsActive
                        ? "text-brand-orange"
                        : "text-zinc-400 group-hover:text-zinc-600"
                    )}
                  />
                  <span>{t("notificationsShort")}</span>
                </div>
              </Link>
            </nav>
          </div>
        ) : (
          <div>
            <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
              {t("sections.main")}
            </div>
            <nav className="flex flex-col gap-1">
              {/* Overview */}
              <Link
                href="/overview"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isOverviewActive ? activeLinkClass : inactiveLinkClass
                )}
              >
                <div className="flex items-center gap-3">
                  <LayoutGrid
                    className={cn(
                      "size-[18px] transition-colors",
                      isOverviewActive
                        ? "text-brand-orange"
                        : "text-zinc-400 group-hover:text-zinc-600"
                    )}
                  />
                  <span>{t("overview")}</span>
                </div>
              </Link>

              {/* Live Orders */}
              <Link
                href="/orders"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isOrdersActive ? activeLinkClass : inactiveLinkClass
                )}
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag
                    className={cn(
                      "size-[18px] transition-colors",
                      isOrdersActive
                        ? "text-brand-orange"
                        : "text-zinc-400 group-hover:text-zinc-600"
                    )}
                  />
                  <span>{t("orders")}</span>
                </div>
                <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  {t("live")}
                </span>
              </Link>

              {/* Menu & Catalog Group */}
              <div className="flex flex-col gap-1 mt-2">
                <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                  {t("sections.menuCatalog")}
                </div>

                {/* Products Submenu */}
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => setProductsExpanded(!productsExpanded)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group text-start cursor-pointer",
                      isProductsRoute
                        ? "text-zinc-900 font-semibold bg-zinc-50/80"
                        : inactiveLinkClass
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <UtensilsCrossed
                        className={cn(
                          "size-[18px] transition-colors",
                          isProductsRoute
                            ? "text-brand-orange"
                            : "text-zinc-400 group-hover:text-zinc-600"
                        )}
                      />
                      <span>{t("products")}</span>
                    </div>
                    {productsExpanded ? (
                      <ChevronDown className="size-4 text-zinc-600" />
                    ) : (
                      <ChevronRight className="size-4 text-zinc-400 group-hover:text-zinc-500 rtl:rotate-180" />
                    )}
                  </button>

                  {productsExpanded && (
                    <div className="flex flex-col gap-1 ps-4 pe-1 mt-0.5">
                      <Link
                        href="/products"
                        className={cn(
                          "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                          pathname === "/products"
                            ? activeLinkClass
                            : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                        )}
                      >
                        {t("allProducts")}
                      </Link>
                      <Link
                        href="/products/add"
                        className={cn(
                          "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                          pathname === "/products/add"
                            ? activeLinkClass
                            : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                        )}
                      >
                        {t("addProduct")}
                      </Link>
                    </div>
                  )}
                </div>

                {/* Categories */}
                <Link
                  href="/categories"
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group",
                    isCategoriesRoute ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Tags
                      className={cn(
                        "size-4 transition-colors",
                        isCategoriesRoute
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("categories")}</span>
                  </div>
                </Link>

                {/* Addons / Extras */}
                <Link
                  href="/addons"
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group",
                    isAddonsRoute ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <PlusCircle
                      className={cn(
                        "size-4 transition-colors",
                        isAddonsRoute
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("addons")}</span>
                  </div>
                </Link>
              </div>

              {/* Marketing Section */}
              <div className="flex flex-col gap-1 mt-2">
                <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                  {t("sections.marketing")}
                </div>

                {/* Promotions */}
                <Link
                  href="/promotions"
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isPromotionsActive ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Percent
                      className={cn(
                        "size-[18px] transition-colors",
                        isPromotionsActive
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("promotions")}</span>
                  </div>
                </Link>

                {/* Coupons */}
                <Link
                  href="/coupons"
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isCouponsActive ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Ticket
                      className={cn(
                        "size-[18px] transition-colors",
                        isCouponsActive
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("coupons")}</span>
                  </div>
                </Link>
              </div>

              {/* Operations Section */}
              <div className="flex flex-col gap-1 mt-2">
                <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                  {t("sections.operations")}
                </div>

                {/* Delivery Zones */}
                <Link
                  href="/delivery-zones"
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isDeliveryZonesActive ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <MapPin
                      className={cn(
                        "size-[18px] transition-colors",
                        isDeliveryZonesActive
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("deliveryZones")}</span>
                  </div>
                </Link>

                {/* Reviews */}
                <Link
                  href="/reviews"
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isReviewsActive ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Star
                      className={cn(
                        "size-[18px] transition-colors",
                        isReviewsActive
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("reviews")}</span>
                  </div>
                </Link>

                {/* Notifications */}
                <Link
                  href="/notifications"
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isNotificationsActive ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Bell
                      className={cn(
                        "size-[18px] transition-colors",
                        isNotificationsActive
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("notifications")}</span>
                  </div>
                </Link>
              </div>

              {/* Management Section */}
              <div className="flex flex-col gap-1 mt-2">
                <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                  {t("sections.management")}
                </div>

                {/* Reports */}
                <Link
                  href="/reports"
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isReportsActive ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <BarChart3
                      className={cn(
                        "size-[18px] transition-colors",
                        isReportsActive
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("reports")}</span>
                  </div>
                </Link>

                {/* Staff / Users / Drivers */}
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => setUsersExpanded(!usersExpanded)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group text-start cursor-pointer",
                      isUsersRoute
                        ? "text-zinc-900 font-semibold bg-zinc-50/80"
                        : inactiveLinkClass
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Users
                        className={cn(
                          "size-[18px] transition-colors",
                          isUsersRoute
                            ? "text-brand-orange"
                            : "text-zinc-400 group-hover:text-zinc-600"
                        )}
                      />
                      <span>{t("users")}</span>
                    </div>
                    {usersExpanded ? (
                      <ChevronDown className="size-4 text-zinc-600" />
                    ) : (
                      <ChevronRight className="size-4 text-zinc-400 group-hover:text-zinc-500 rtl:rotate-180" />
                    )}
                  </button>

                  {usersExpanded && (
                    <div className="flex flex-col gap-1 ps-4 pe-1 mt-0.5">
                      <Link
                        href="/users"
                        className={cn(
                          "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                          pathname === "/users"
                            ? activeLinkClass
                            : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                        )}
                      >
                        {t("allAccounts")}
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/users/add"
                          className={cn(
                            "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                            pathname === "/users/add"
                              ? activeLinkClass
                              : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                          )}
                        >
                          {t("addStaffDriver")}
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                {/* Settings */}
                <Link
                  href="/settings"
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                    isSettingsActive ? activeLinkClass : inactiveLinkClass
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Settings
                      className={cn(
                        "size-[18px] transition-colors",
                        isSettingsActive
                          ? "text-brand-orange"
                          : "text-zinc-400 group-hover:text-zinc-600"
                      )}
                    />
                    <span>{t("settings")}</span>
                  </div>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>

      {/* Bottom Status indicator */}
      <div className="pt-4 border-t border-zinc-100 flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-zinc-700">
            {isDelivery ? t("driverOnline") : t("kitchenOnline")}
          </span>
        </div>
        <span className="text-[11px] text-zinc-400 font-medium">v1.1.0</span>
      </div>
    </aside>
  );
}
