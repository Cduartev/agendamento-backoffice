import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_ROUTES = ["/login", "/forgot-password", "/reset-password", "/401", "/403"];
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/businesses",
  "/plans",
  "/payments",
  "/subscriptions",
  "/customers",
  "/professionals",
  "/services",
  "/appointments",
  "/recurring-appointments",
  "/sessions",
  "/anamnese",
  "/billing-email-events",
  "/webhook-events",
  "/admins",
  "/audit-logs",
  "/settings",
  "/api/search",
  "/api/export",
];

function isProtectedRoute(pathname: string) {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const response = await updateSession(request);
  const hasAccessToken = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-backoffice"));

  if (PUBLIC_ROUTES.includes(pathname) && hasAccessToken && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (!isProtectedRoute(pathname)) {
    return response;
  }

  if (!hasAccessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
