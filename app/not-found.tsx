import Link from "next/link";
import { FileQuestion, Home } from "lucide-react";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("common");

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="relative">
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none">
            <span className="text-[11rem] font-black text-primary select-none leading-none">
              404
            </span>
          </div>
          <div className="relative z-10 flex flex-col items-center">
            <div className="size-20 bg-primary/10 border border-primary/20 rounded-3xl flex items-center justify-center mb-6 shadow-sm">
              <FileQuestion className="size-10 text-primary" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              {t("notFoundTitle")}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-stone-500 leading-relaxed">
              {t("notFoundDescription")}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold rounded-xl text-white bg-primary hover:bg-primary/90 transition-all shadow-md shadow-primary/20 gap-2"
          >
            <Home className="size-4" />
            {t("backToHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}
