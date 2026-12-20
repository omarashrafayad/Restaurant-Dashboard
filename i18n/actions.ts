"use server";

import { cookies } from "next/headers";
import { isValidLocale, LOCALE_COOKIE_NAME, Locale } from "./config";

export async function setLocaleAction(locale: Locale): Promise<void> {
  if (!isValidLocale(locale)) return;
  const cookieStore = await cookies();
  cookieStore.set({
    name: LOCALE_COOKIE_NAME,
    value: locale,
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: "lax",
  });
}
