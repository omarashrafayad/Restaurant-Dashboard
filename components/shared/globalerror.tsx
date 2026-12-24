"use client";

import { AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";

export default function GlobalError({ message }: { message?: string } = {}) {
  const t = useTranslations("common");
  return (
    <main className="flex items-center justify-center p-8 sm:p-10 bg-white text-stone-900 rounded-2xl border border-stone-200/80 shadow-2xs">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="inline-flex items-center justify-center size-14 rounded-2xl bg-red-50 text-red-600 ring-8 ring-red-50/60">
          <AlertTriangle className="size-7 stroke-[2.25]" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-stone-900">
            {t("somethingWentWrong")}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
            {message || t("unexpectedError")}
          </p>
        </div>
      </div>
    </main>
  );
}
