import { NextResponse } from "next/server";
import { hasAdminRole, verifyAuthToken } from "./lib/auth";

// Public browsing: the whole shop is open without an account and there is no
// client login or signup. The only sign-in is the hidden admin login at
// /admin/login, and only admin sessions may open admin-protected areas.
export default function proxy(request) {
  const pathname = request.nextUrl.pathname;
  const normalized =
    pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  // Client login/signup no longer exist: send those URLs (and the legacy
  // /signin alias) to the home page.
  if (normalized === "/login" || normalized === "/signup" || normalized === "/signin") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  // The hidden admin sign-in page itself is always reachable.
  if (normalized === "/admin/login") {
    return NextResponse.next();
  }

  const isAdminPage = normalized.startsWith("/admin");
  const isOrdersPage = normalized === "/orders";
  const isProductWrite =
    normalized.startsWith("/api/products") &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
  const isProtected = isAdminPage || isOrdersPage || isProductWrite;

  // Everything else (home, shop, products, dashboard, product reads, ...) is
  // public and needs no account.
  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get("auth_token")?.value;
  const user = verifyAuthToken(token);

  if (!user) {
    if (normalized.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const adminLoginUrl = request.nextUrl.clone();
    adminLoginUrl.pathname = "/admin/login";
    adminLoginUrl.search = "";
    return NextResponse.redirect(adminLoginUrl);
  }

  if (!hasAdminRole(user)) {
    if (normalized.startsWith("/api/")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  return NextResponse.next();
}

// Match pages and API routes while skipping static files and Next.js internals
export const config = {
  matcher: [
    "/((?!.*\\..*|_next).*)",
    "/",
    "/(api|trpc)(.*)",
  ],
};
