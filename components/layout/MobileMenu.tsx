"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Menu, X, Bell, LogOut, Loader2 } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { logoutAction } from "@/features/auth/api/auth";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SidebarNav } from "./SidebarNav";

const emptySubscribe = () => () => {};

export function MobileMenu() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = React.useState<string | null>(null);
  const isOpen = openPath === pathname;
  const setIsOpen = React.useCallback(
    (open: boolean) => setOpenPath(open ? pathname : null),
    [pathname]
  );
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const router = useRouter();
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const user = useAuthStore((s) => s.user);
  const rawRole = user?.role?.toLowerCase();
  const isDelivery = rawRole === "delivery";

  const displayName = user?.fullName || user?.name || t("brandName");
  const displayRole =
    rawRole === "admin" ||
    rawRole === "manager" ||
    rawRole === "delivery" ||
    rawRole === "user"
      ? tCommon(`roles.${rawRole}`)
      : user?.role?.toUpperCase() || "";

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, setIsOpen]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logoutAction();
      useAuthStore.getState().logout();
      setIsOpen(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* Sticky Top Mobile Bar */}
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-2xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={isOpen}
            className="size-10 rounded-xl border border-primary/20 bg-primary/[0.07] text-primary hover:bg-primary hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95"
          >
            <Menu className="size-5" />
          </button>

          <Link
            href={isDelivery ? "/delivery" : "/overview"}
            className="flex items-center gap-2 min-w-0"
          >
            <div className="size-9 rounded-xl bg-white border border-stone-200/80 p-0.5 flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src="/take-five-logo.jpg"
                alt={t("brandName")}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-sm text-stone-900 leading-tight truncate">
                {t("brandName")}
              </span>
              <span className="text-[10px] font-semibold text-primary truncate">
                {isDelivery ? t("deliveryPortal") : t("restaurantAdmin")}
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/notifications"
            aria-label={t("notificationsShort")}
            className="relative size-9 rounded-xl border border-stone-200/80 bg-white flex items-center justify-center text-stone-600 hover:text-primary hover:border-primary/30 transition-colors"
          >
            <Bell className="size-4" />
            <span className="absolute top-2 end-2 size-1.5 rounded-full bg-primary ring-2 ring-white" />
          </Link>
          <LanguageSwitcher className="h-9 px-2.5" />
        </div>
      </div>

      {/* Full Slide-Over Mobile Sidebar Drawer */}
      {isOpen &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="md:hidden fixed inset-0 z-[90] flex"
          >
            {/* Backdrop */}
            <div
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-stone-950/55 backdrop-blur-[2px] animate-in fade-in duration-200"
              aria-hidden="true"
            />

            {/* Drawer Panel (anchors automatically to inline-start: right in AR, left in EN) */}
            <aside className="relative z-10 w-[86vw] max-w-[310px] h-[100dvh] bg-white shadow-2xl border-e border-stone-200/80 flex flex-col animate-in fade-in duration-200">
              {/* Drawer Brand Header */}
              <div className="flex items-center justify-between gap-3 px-4 py-4 border-b border-stone-100 shrink-0">
                <Link
                  href={isDelivery ? "/delivery" : "/overview"}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  <div className="size-10 rounded-xl bg-white border border-stone-200/90 p-1 shadow-2xs flex items-center justify-center shrink-0">
                    <img
                      src="/take-five-logo.jpg"
                      alt={t("brandName")}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-extrabold text-sm text-stone-900 leading-tight truncate">
                      {t("brandName")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary truncate">
                      <span className="size-1.5 rounded-full bg-brand-gold shrink-0" />
                      {isDelivery ? t("deliveryPortal") : t("restaurantAdmin")}
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close navigation menu"
                  className="size-9 rounded-xl bg-stone-100 text-stone-500 hover:bg-primary/10 hover:text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* ALL Navigation Items — Scrollable */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
                <SidebarNav collapsed={false} onNavigate={() => setIsOpen(false)} />
              </div>

              {/* Drawer Footer: User Profile + Logout + Online Status */}
              <div className="p-3.5 border-t border-stone-100 bg-stone-50/70 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-stone-200/70">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="size-9 rounded-full overflow-hidden shrink-0 border border-primary/20 bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                      {user?.profileImg ? (
                        <img
                          src={user.profileImg}
                          alt={displayName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        displayName.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-stone-900 truncate">
                        {displayName}
                      </span>
                      <span className="text-[11px] font-semibold text-primary truncate">
                        {displayRole}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    title={t("logout")}
                    className="size-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    {isLoggingOut ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <LogOut className="size-4" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between px-1.5">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[11px] font-semibold text-stone-600">
                      {isDelivery ? t("driverOnline") : t("kitchenOnline")}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-stone-400">v2.0</span>
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
