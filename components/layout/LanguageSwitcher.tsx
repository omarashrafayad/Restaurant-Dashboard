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
        "h-10 px-3 rounded-xl border border-stone-200/90 bg-white flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:bg-primary/[0.05] hover:text-primary hover:border-primary/30 transition-all shadow-2xs cursor-pointer disabled:opacity-60",
        className
      )}
    >
      {isPending ? (
        <Loader2 className="size-3.5 animate-spin text-primary" />
      ) : (
        <Languages className="size-3.5 text-primary" />
      )}
      <span>{locale === "ar" ? "EN" : "العربية"}</span>
    </button>
  );
}
