import { NextRequest, NextResponse } from "next/server";

const DELIVERY_ALLOWED_PREFIXES = ["/delivery", "/notifications"];

export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value?.toLowerCase();
  const hasToken = !!token && token !== "undefined" && token !== "null";
  const { pathname } = request.nextUrl;

  const isLoginPage = pathname === "/login" || pathname.startsWith("/login");
  const isDelivery = role === "delivery";

  // If user is accessing the login page
  if (isLoginPage) {
    if (hasToken) {
      return NextResponse.redirect(
        new URL(isDelivery ? "/delivery" : "/overview", request.url)
      );
    }
    return NextResponse.next();
  }

  // If user is accessing any protected page without a token
  if (!hasToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Restrict delivery drivers strictly to delivery routes & notifications inbox
  if (isDelivery) {
    const allowed = DELIVERY_ALLOWED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
    if (!allowed) {
      return NextResponse.redirect(new URL("/delivery", request.url));
    }
    return NextResponse.next();
  }

  // Staff (admin / manager) shouldn't land on the delivery-only route (backend returns 403)
  if (pathname === "/delivery" || pathname.startsWith("/delivery/")) {
    return NextResponse.redirect(new URL("/orders", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
