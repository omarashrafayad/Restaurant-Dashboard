"use client";

import { AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";

export default function GlobalError({ message }: { message?: string } = {}) {
  const t = useTranslations("common");
  return (
    <main className="flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors rounded-2xl border border-zinc-200/80">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 ring-8 ring-red-50 dark:ring-red-950/20 shadow-sm">
          <AlertTriangle className="w-8 h-8 stroke-[2.25]" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
            {t("somethingWentWrong")}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            {message || t("unexpectedError")}
          </p>
        </div>
      </div>
    </main>
  );
}
