"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  ShoppingBag,
  UtensilsCrossed,
  Tags,
  FolderTree,
  Award,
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
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  const isOverviewActive = pathname === "/" || pathname === "/overview";
  const isOrdersActive = pathname.startsWith("/orders");
  const isProductsRoute = pathname.startsWith("/products");
  const isCategoriesRoute = pathname.startsWith("/categories");
  const isSubcategoriesRoute = pathname.startsWith("/subcategories");
  const isBrandsRoute = pathname.startsWith("/brands");
  const isMenuSectionActive =
    isProductsRoute || isCategoriesRoute || isSubcategoriesRoute || isBrandsRoute;

  const isPromotionsActive = pathname.startsWith("/promotions");
  const isCouponsActive = pathname.startsWith("/coupons");
  const isMarketingActive = isPromotionsActive || isCouponsActive;

  const isDeliveryZonesActive = pathname.startsWith("/delivery-zones");
  const isReviewsActive = pathname.startsWith("/reviews");
  const isNotificationsActive = pathname.startsWith("/notifications");
  const isOperationsActive =
    isDeliveryZonesActive || isReviewsActive || isNotificationsActive;

  const isReportsActive = pathname.startsWith("/reports");
  const isUsersRoute = pathname.startsWith("/users");
  const isSettingsActive = pathname.startsWith("/settings");

  const [menuExpanded, setMenuExpanded] = React.useState<boolean>(
    isMenuSectionActive || true
  );
  const [productsExpanded, setProductsExpanded] = React.useState<boolean>(
    isProductsRoute || false
  );
  const [marketingExpanded, setMarketingExpanded] = React.useState<boolean>(
    isMarketingActive || false
  );
  const [operationsExpanded, setOperationsExpanded] = React.useState<boolean>(
    isOperationsActive || false
  );
  const [usersExpanded, setUsersExpanded] = React.useState<boolean>(
    isUsersRoute || false
  );

  return (
    <aside className="w-64 min-w-[16rem] h-screen sticky top-0 flex flex-col justify-between bg-white border-r border-zinc-200/80 px-4 py-5 select-none z-30 overflow-y-auto">
      {/* Top: Brand Logo */}
      <div className="flex flex-col gap-6">
        <Link href="/overview" className="flex items-center gap-3 px-2 group">
          <div className="size-11 flex items-center bg-transparent justify-center shrink-0">
            <img
              src="/take-five-logo.jpg"
              alt="Take Five Logo"
              className="w-full h-full object-contain rounded-xl shadow-2xs group-hover:scale-105 transition-transform"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base text-zinc-900 tracking-tight leading-tight">
              Take Five
            </span>
            <span className="text-xs text-brand-orange font-medium">
              Restaurant Admin
            </span>
          </div>
        </Link>

        {/* Navigation Section */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
            MAIN
          </div>
          <nav className="flex flex-col gap-1">
            {/* Overview */}
            <Link
              href="/overview"
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                isOverviewActive
                  ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                <span>Overview</span>
              </div>
            </Link>

            {/* Live Orders */}
            <Link
              href="/orders"
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                isOrdersActive
                  ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                <span>Orders</span>
              </div>
              <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                Live
              </span>
            </Link>

            {/* Menu & Catalog Group */}
            <div className="flex flex-col gap-1 mt-2">
              <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                MENU & CATALOG
              </div>

              {/* Products Submenu */}
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => setProductsExpanded(!productsExpanded)}
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group text-left cursor-pointer",
                    isProductsRoute
                      ? "text-zinc-900 font-semibold bg-zinc-50/80"
                      : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                    <span>Products</span>
                  </div>
                  {productsExpanded ? (
                    <ChevronDown className="size-4 text-zinc-600" />
                  ) : (
                    <ChevronRight className="size-4 text-zinc-400 group-hover:text-zinc-500" />
                  )}
                </button>

                {productsExpanded && (
                  <div className="flex flex-col gap-1 pl-4 pr-1 mt-0.5">
                    <Link
                      href="/products"
                      className={cn(
                        "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                        pathname === "/products"
                          ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                          : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                      )}
                    >
                      All Products
                    </Link>
                    <Link
                      href="/products/add"
                      className={cn(
                        "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                        pathname === "/products/add"
                          ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                          : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                      )}
                    >
                      Add Product
                    </Link>
                  </div>
                )}
              </div>

              {/* Categories */}
              <Link
                href="/categories"
                className={cn(
                  "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group",
                  isCategoriesRoute
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Categories</span>
                </div>
              </Link>

              {/* Subcategories */}
              <Link
                href="/subcategories"
                className={cn(
                  "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group",
                  isSubcategoriesRoute
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
                )}
              >
                <div className="flex items-center gap-3">
                  <FolderTree
                    className={cn(
                      "size-4 transition-colors",
                      isSubcategoriesRoute
                        ? "text-brand-orange"
                        : "text-zinc-400 group-hover:text-zinc-600"
                    )}
                  />
                  <span>Subcategories</span>
                </div>
              </Link>

              {/* Brands */}
              <Link
                href="/brands"
                className={cn(
                  "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group",
                  isBrandsRoute
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
                )}
              >
                <div className="flex items-center gap-3">
                  <Award
                    className={cn(
                      "size-4 transition-colors",
                      isBrandsRoute
                        ? "text-brand-orange"
                        : "text-zinc-400 group-hover:text-zinc-600"
                    )}
                  />
                  <span>Brands</span>
                </div>
              </Link>
            </div>

            {/* Marketing Section */}
            <div className="flex flex-col gap-1 mt-2">
              <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                MARKETING
              </div>

              {/* Promotions */}
              <Link
                href="/promotions"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isPromotionsActive
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Promotions & Deals</span>
                </div>
              </Link>

              {/* Coupons */}
              <Link
                href="/coupons"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isCouponsActive
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Coupons</span>
                </div>
              </Link>
            </div>

            {/* Operations Section */}
            <div className="flex flex-col gap-1 mt-2">
              <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                OPERATIONS
              </div>

              {/* Delivery Zones */}
              <Link
                href="/delivery-zones"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isDeliveryZonesActive
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Delivery Zones</span>
                </div>
              </Link>

              {/* Reviews */}
              <Link
                href="/reviews"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isReviewsActive
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Customer Reviews</span>
                </div>
              </Link>

              {/* Notifications */}
              <Link
                href="/notifications"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isNotificationsActive
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Broadcast & Inbox</span>
                </div>
              </Link>
            </div>

            {/* Management Section */}
            <div className="flex flex-col gap-1 mt-2">
              <div className="px-3 mb-1 text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                MANAGEMENT
              </div>

              {/* Reports */}
              <Link
                href="/reports"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isReportsActive
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Sales & Reports</span>
                </div>
              </Link>

              {/* Staff / Users */}
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => setUsersExpanded(!usersExpanded)}
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group text-left cursor-pointer",
                    isUsersRoute
                      ? "text-zinc-900 font-semibold bg-zinc-50/80"
                      : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                    <span>Users & Staff</span>
                  </div>
                  {usersExpanded ? (
                    <ChevronDown className="size-4 text-zinc-600" />
                  ) : (
                    <ChevronRight className="size-4 text-zinc-400 group-hover:text-zinc-500" />
                  )}
                </button>

                {usersExpanded && (
                  <div className="flex flex-col gap-1 pl-4 pr-1 mt-0.5">
                    <Link
                      href="/users"
                      className={cn(
                        "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                        pathname === "/users"
                          ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                          : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                      )}
                    >
                      All Accounts
                    </Link>
                    <Link
                      href="/users/add"
                      className={cn(
                        "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                        pathname === "/users/add"
                          ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                          : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                      )}
                    >
                      Add Staff Member
                    </Link>
                  </div>
                )}
              </div>

              {/* Settings */}
              <Link
                href="/settings"
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isSettingsActive
                    ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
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
                  <span>Restaurant Settings</span>
                </div>
              </Link>
            </div>
          </nav>
        </div>
      </div>

      {/* Bottom Store Status indicator */}
      <div className="pt-4 border-t border-zinc-100 flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-zinc-700">Kitchen Online</span>
        </div>
        <span className="text-[11px] text-zinc-400 font-medium">v1.0.0</span>
      </div>
    </aside>
  );
}
