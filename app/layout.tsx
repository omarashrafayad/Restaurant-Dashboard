import "./globals.css";
import Providers from "./providers";
import AuthInitializer from "@/features/auth/components/AuthInitializer";
import { getProfile } from "@/features/auth/api/auth";
import { Toaster } from "@/components/ui/sonner";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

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
  const { user, token } = await getProfile();

  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="antialiased bg-background text-foreground">
        <Providers>
          <AuthInitializer user={user} token={token} />
          <Toaster position="top-right" richColors />
          <main className="min-h-screen">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
