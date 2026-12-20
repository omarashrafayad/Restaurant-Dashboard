import "./globals.css";
import Providers from "./providers";
import AuthInitializer from "@/features/auth/components/AuthInitializer";
import { getProfile } from "@/features/auth/api/auth";
import { Toaster } from "@/components/ui/sonner";
import { Geist, Cairo } from "next/font/google";
import { cn } from "@/lib/utils";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { getDirection, isValidLocale, defaultLocale } from "@/i18n/config";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

export const metadata = {
  title: "Take Five - Restaurant Admin Dashboard",
  description: "Take Five Restaurant Administration & Order Management System",
  icons: {
    icon: "/logo.jpg",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ user, token }, rawLocale, messages] = await Promise.all([
    getProfile(),
    getLocale(),
    getMessages(),
  ]);

  const locale = isValidLocale(rawLocale) ? rawLocale : defaultLocale;
  const dir = getDirection(locale);
  const isArabic = locale === "ar";

  return (
    <html
      lang={locale}
      dir={dir}
      className={cn(geist.variable, cairo.variable, isArabic ? cairo.className : "font-sans")}
    >
      <body className="antialiased bg-background text-foreground">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <AuthInitializer user={user} token={token} />
            <Toaster position={isArabic ? "top-left" : "top-right"} richColors />
            <main className="min-h-screen">{children}</main>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
