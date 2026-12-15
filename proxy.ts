import { NextResponse } from "next/server";
import { hasAdminRole, verifyAuthToken } from "./lib/auth";

// Login gate: signed-out visitors go to /login, and only accounts with the
// admin role may open /admin pages (other than the hidden /admin/login page).
export default function proxy(request) {
  const pathname = request.nextUrl.pathname;

  const isAdminLoginPage = pathname === "/admin/login";
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/signin" ||
    isAdminLoginPage;
  const isAuthApi = pathname.startsWith("/api/auth/");

  if (isAuthPage || isAuthApi) {
    return NextResponse.next();
  }

  const token = request.cookies.get("auth_token")?.value;
  const user = verifyAuthToken(token);

  if (!user) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  const isAdminPage = pathname.startsWith("/admin") && !isAdminLoginPage;
  const isOrdersPage = pathname === "/orders";
  const isProductWrite =
    pathname.startsWith("/api/products") &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);

  if ((isAdminPage || isOrdersPage || isProductWrite) && !hasAdminRole(user)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    // Normal users/clients are sent to the client login, never into /admin.
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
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
