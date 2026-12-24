"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bell, ChevronDown, LogOut, Loader2, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { logoutAction } from "@/features/auth/api/auth";
import { LanguageSwitcher } from "./LanguageSwitcher";

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const user = useAuthStore().user;
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logoutAction();
      useAuthStore.getState().logout();
      setIsDropdownOpen(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const displayName = user?.fullName || user?.name || tNav("brandName");
  const rawRole = user?.role?.toLowerCase();
  const displayRole =
    rawRole === "admin" ||
    rawRole === "manager" ||
    rawRole === "delivery" ||
    rawRole === "user"
      ? tCommon(`roles.${rawRole}`)
      : user?.role?.toUpperCase() || "";
  const isDelivery = rawRole === "delivery";

  return (
    <header
      className={cn(
        "w-full flex flex-col md:flex-row md:items-center justify-between gap-3.5 py-4 px-4 sm:px-6 md:px-8 md:py-5 border-b border-stone-200/80 bg-white/85 backdrop-blur-md md:sticky md:top-0 z-20",
        className
      )}
    >
      {/* Page Title & Description */}
      <div className="flex flex-col gap-0.5 min-w-0">
        <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight leading-tight truncate">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-stone-500 font-normal leading-relaxed line-clamp-2">
            {description}
          </p>
        )}
      </div>

      {/* Actions / Language / Notifications / Profile */}
      <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 sm:gap-2.5 w-full md:w-auto shrink-0">
        {actions && (
          <div className="flex flex-wrap items-center gap-2 flex-1 md:flex-initial">
            {actions}
          </div>
        )}

        <div className="hidden md:flex items-center gap-2">
          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* Notification Bell */}
          <Link
            href="/notifications"
            aria-label={tNav("notificationsShort")}
            className="relative size-10 rounded-xl border border-stone-200/90 bg-white flex items-center justify-center text-stone-600 hover:bg-primary/[0.05] hover:text-primary hover:border-primary/30 transition-all shadow-2xs cursor-pointer"
          >
            <Bell className="size-4" />
            <span className="absolute top-2.5 end-2.5 size-2 rounded-full bg-primary ring-2 ring-white" />
          </Link>

          {/* User Profile Pill with Interactive Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
              aria-haspopup="true"
              className={cn(
                "flex items-center gap-2.5 ps-1.5 pe-3 py-1.5 rounded-full border bg-white hover:bg-stone-50 transition-all shadow-2xs cursor-pointer select-none",
                isDropdownOpen
                  ? "border-primary/50 ring-3 ring-primary/10 bg-stone-50"
                  : "border-stone-200/90"
              )}
            >
              <div className="relative size-7 rounded-full overflow-hidden shrink-0 border border-primary/20 bg-primary/10 flex items-center justify-center font-bold text-xs text-primary">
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
              <span className="text-xs font-semibold text-stone-900 max-w-[120px] truncate">
                {displayName}
              </span>
              <ChevronDown
                className={cn(
                  "size-3.5 text-stone-400 ms-0.5 transition-transform duration-200",
                  isDropdownOpen && "rotate-180 text-primary"
                )}
              />
            </button>

            {/* User Menu Dropdown */}
            {isDropdownOpen && (
              <div className="absolute end-0 top-full mt-2 w-64 rounded-2xl border border-stone-200/90 bg-white p-1.5 shadow-xl shadow-stone-950/10 z-50 animate-in fade-in-50 zoom-in-95 duration-150">
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-stone-50/90 border border-stone-100 mb-1">
                  <div className="relative size-9 rounded-full overflow-hidden shrink-0 border border-primary/20 bg-primary/10 flex items-center justify-center font-bold text-xs text-primary">
                    {displayName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-stone-900 truncate">
                      {displayName}
                    </span>
                    <span className="text-[11px] text-primary font-semibold tracking-wide">
                      {displayRole}
                    </span>
                  </div>
                </div>

                {!isDelivery && (
                  <>
                    <Link
                      href="/settings"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100/70 transition-colors"
                    >
                      <Settings className="size-4 text-stone-400" />
                      <span>{tNav("settings")}</span>
                    </Link>
                    <div className="h-px bg-stone-100 my-1" />
                  </>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50/80 transition-colors cursor-pointer text-start disabled:opacity-60"
                >
                  {isLoggingOut ? (
                    <Loader2 className="size-4 animate-spin text-red-500" />
                  ) : (
                    <LogOut className="size-4 text-red-500" />
                  )}
                  <span>{isLoggingOut ? tNav("loggingOut") : tNav("logout")}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
