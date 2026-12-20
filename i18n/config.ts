export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

export function isValidLocale(value?: string | null): value is Locale {
  return value === "en" || value === "ar";
}

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Pick localized bilingual field with graceful fallback. */
export function pickLocalized(
  locale: string,
  en?: string | null,
  ar?: string | null,
  fallback = ""
): string {
  if (locale === "ar") {
    return (ar && ar.trim()) || (en && en.trim()) || fallback;
  }
  return (en && en.trim()) || (ar && ar.trim()) || fallback;
}
