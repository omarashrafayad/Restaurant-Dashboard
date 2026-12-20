"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Languages, Loader2 } from "lucide-react";
import { setLocaleAction } from "@/i18n/actions";
import { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const nextLocale: Locale = locale === "ar" ? "en" : "ar";

  const handleToggle = () => {
    startTransition(async () => {
      await setLocaleAction(nextLocale);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      title={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className={cn(
        "h-10 px-3 rounded-xl border border-zinc-200/80 bg-white flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 transition-colors shadow-2xs cursor-pointer disabled:opacity-60",
        className
      )}
    >
      {isPending ? (
        <Loader2 className="size-3.5 animate-spin text-brand-orange" />
      ) : (
        <Languages className="size-3.5 text-brand-orange" />
      )}
      <span>{locale === "ar" ? "EN" : "العربية"}</span>
    </button>
  );
}
