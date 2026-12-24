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
  Sparkles,
  UserPlus,
  PackagePlus,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";

interface SidebarNavProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const user = useAuthStore((s) => s.user);
  const role = user?.role?.toLowerCase();
  const isDelivery = role === "delivery";
  const isAdmin = role === "admin";

  const isDeliveryRoute =
    pathname.startsWith("/delivery") && !pathname.startsWith("/delivery-zones");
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

  const [productsToggle, setProductsToggle] = React.useState<boolean | null>(
    null
  );
  const [usersToggle, setUsersToggle] = React.useState<boolean | null>(null);

  const productsExpanded = productsToggle ?? isProductsRoute;
  const usersExpanded = usersToggle ?? isUsersRoute;

  const navItemClass = (active: boolean) =>
    cn(
      "relative flex items-center rounded-xl text-[13px] font-medium transition-all duration-150 group",
      collapsed ? "justify-center p-2" : "justify-between px-2.5 py-2 gap-2.5",
      active
        ? "bg-primary/[0.08] text-primary font-bold ring-1 ring-primary/15"
        : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/75"
    );

  const iconBoxClass = (active: boolean) =>
    cn(
      "size-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-150",
      active
        ? "bg-primary text-white shadow-sm shadow-primary/30"
        : "bg-stone-100/80 text-stone-500 group-hover:bg-primary/10 group-hover:text-primary"
    );

  const subLinkClass = (active: boolean) =>
    cn(
      "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all",
      active
        ? "bg-primary/[0.08] text-primary font-bold"
        : "text-stone-500 hover:text-stone-900 hover:bg-stone-100/70"
    );

  const sectionHeader = (label: string) =>
    collapsed ? (
      <div className="my-2 mx-2 h-px bg-stone-200/70" />
    ) : (
      <div className="px-2.5 pt-3 pb-1.5 text-[10px] font-bold text-stone-400 tracking-widest uppercase">
        {label}
      </div>
    );

  const renderLink = ({
    href,
    label,
    icon: Icon,
    active,
    badge,
  }: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    active: boolean;
    badge?: React.ReactNode;
  }) => (
    <Link
      href={href}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={navItemClass(active)}
    >
      {active && !collapsed && (
        <span className="absolute start-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-e-full bg-primary" />
      )}
      <div className={cn("flex items-center min-w-0", collapsed ? "" : "gap-2.5")}>
        <span className={iconBoxClass(active)}>
          <Icon className="size-[17px]" />
        </span>
        {!collapsed && <span className="truncate">{label}</span>}
      </div>
      {!collapsed && badge}
      {collapsed && badge && (
        <span className="absolute top-1.5 end-1.5 size-2 rounded-full bg-brand-gold ring-2 ring-white" />
      )}
    </Link>
  );

  const liveBadge = (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-brand-gold/20 text-amber-900 border border-brand-gold/40 px-2 py-0.5 rounded-full shrink-0">
      <span className="size-1.5 rounded-full bg-primary animate-pulse" />
      {t("live")}
    </span>
  );

  if (isDelivery) {
    return (
      <nav className="flex flex-col gap-1" aria-label="Delivery Navigation">
        {!collapsed && (
          <div className="px-2.5 pb-1.5 text-[10px] font-bold text-stone-400 tracking-widest uppercase">
            {t("sections.deliveryDriver")}
          </div>
        )}
        {renderLink({
          href: "/delivery",
          label: t("myDeliveries"),
          icon: Truck,
          active: isDeliveryRoute,
          badge: liveBadge,
        })}
        {renderLink({
          href: "/notifications",
          label: t("notificationsShort"),
          icon: Bell,
          active: isNotificationsActive,
        })}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-0.5" aria-label="Dashboard Navigation">
      {/* Main */}
      {!collapsed && (
        <div className="px-2.5 pb-1.5 text-[10px] font-bold text-stone-400 tracking-widest uppercase">
          {t("sections.main")}
        </div>
      )}
      {renderLink({
        href: "/overview",
        label: t("overview"),
        icon: LayoutGrid,
        active: isOverviewActive,
      })}
      {renderLink({
        href: "/orders",
        label: t("orders"),
        icon: ShoppingBag,
        active: isOrdersActive,
        badge: liveBadge,
      })}

      {/* Menu & Catalog */}
      {sectionHeader(t("sections.menuCatalog"))}

      {collapsed ? (
        renderLink({
          href: "/products",
          label: t("products"),
          icon: UtensilsCrossed,
          active: isProductsRoute,
        })
      ) : (
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setProductsToggle(!productsExpanded)}
            className={cn(
              "relative flex items-center justify-between px-2.5 py-2 gap-2.5 rounded-xl text-[13px] font-medium transition-all group text-start cursor-pointer",
              isProductsRoute
                ? "bg-stone-100/90 text-stone-900 font-bold"
                : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/75"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={iconBoxClass(isProductsRoute)}>
                <UtensilsCrossed className="size-[17px]" />
              </span>
              <span className="truncate">{t("products")}</span>
            </div>
            {productsExpanded ? (
              <ChevronDown className="size-4 text-stone-500 shrink-0" />
            ) : (
              <ChevronRight className="size-4 text-stone-400 group-hover:text-stone-600 rtl:rotate-180 shrink-0" />
            )}
          </button>

          {productsExpanded && (
            <div className="flex flex-col gap-0.5 ms-6 ps-3 border-s border-stone-200/80 my-0.5">
              <Link
                href="/products"
                onClick={onNavigate}
                className={subLinkClass(pathname === "/products")}
              >
                <List className="size-3.5 shrink-0" />
                <span>{t("allProducts")}</span>
              </Link>
              <Link
                href="/products/add"
                onClick={onNavigate}
                className={subLinkClass(pathname === "/products/add")}
              >
                <PackagePlus className="size-3.5 shrink-0" />
                <span>{t("addProduct")}</span>
              </Link>
            </div>
          )}
        </div>
      )}

      {renderLink({
        href: "/categories",
        label: t("categories"),
        icon: Tags,
        active: isCategoriesRoute,
      })}
      {renderLink({
        href: "/addons",
        label: t("addons"),
        icon: PlusCircle,
        active: isAddonsRoute,
      })}

      {/* Marketing */}
      {sectionHeader(t("sections.marketing"))}
      {renderLink({
        href: "/promotions",
        label: t("promotions"),
        icon: Percent,
        active: isPromotionsActive,
      })}
      {renderLink({
        href: "/coupons",
        label: t("coupons"),
        icon: Ticket,
        active: isCouponsActive,
      })}

      {/* Operations */}
      {sectionHeader(t("sections.operations"))}
      {renderLink({
        href: "/delivery-zones",
        label: t("deliveryZones"),
        icon: MapPin,
        active: isDeliveryZonesActive,
      })}
      {renderLink({
        href: "/reviews",
        label: t("reviews"),
        icon: Star,
        active: isReviewsActive,
      })}
      {renderLink({
        href: "/notifications",
        label: t("notifications"),
        icon: Bell,
        active: isNotificationsActive,
      })}

      {/* Management */}
      {sectionHeader(t("sections.management"))}
      {renderLink({
        href: "/reports",
        label: t("reports"),
        icon: BarChart3,
        active: isReportsActive,
      })}

      {collapsed ? (
        renderLink({
          href: "/users",
          label: t("users"),
          icon: Users,
          active: isUsersRoute,
        })
      ) : (
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setUsersToggle(!usersExpanded)}
            className={cn(
              "relative flex items-center justify-between px-2.5 py-2 gap-2.5 rounded-xl text-[13px] font-medium transition-all group text-start cursor-pointer",
              isUsersRoute
                ? "bg-stone-100/90 text-stone-900 font-bold"
                : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/75"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={iconBoxClass(isUsersRoute)}>
                <Users className="size-[17px]" />
              </span>
              <span className="truncate">{t("users")}</span>
            </div>
            {usersExpanded ? (
              <ChevronDown className="size-4 text-stone-500 shrink-0" />
            ) : (
              <ChevronRight className="size-4 text-stone-400 group-hover:text-stone-600 rtl:rotate-180 shrink-0" />
            )}
          </button>

          {usersExpanded && (
            <div className="flex flex-col gap-0.5 ms-6 ps-3 border-s border-stone-200/80 my-0.5">
              <Link
                href="/users"
                onClick={onNavigate}
                className={subLinkClass(pathname === "/users")}
              >
                <Sparkles className="size-3.5 shrink-0" />
                <span>{t("allAccounts")}</span>
              </Link>
              {isAdmin && (
                <Link
                  href="/users/add"
                  onClick={onNavigate}
                  className={subLinkClass(pathname === "/users/add")}
                >
                  <UserPlus className="size-3.5 shrink-0" />
                  <span>{t("addStaffDriver")}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      {renderLink({
        href: "/settings",
        label: t("settings"),
        icon: Settings,
        active: isSettingsActive,
      })}
    </nav>
  );
}
