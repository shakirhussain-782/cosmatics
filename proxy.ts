// Import NextResponse for redirects and JSON responses in the login gate
import { NextResponse } from "next/server";

// Import the session verifier used to check the auth_token cookie
import { verifyAuthToken } from "./lib/auth";

// Login gate proxy that sends signed-out visitors to the signin page first
export default function proxy(request) {
  // Read the pathname of the current request being gated
  const pathname = request.nextUrl.pathname;
  // Allow the signin and signup pages so users can authenticate
  const isAuthPage = pathname === "/signin" || pathname === "/signup";
  // Allow auth API routes so signin, signup, and logout can run
  const isAuthApi = pathname.startsWith("/api/auth/");
  // Let authentication pages and APIs continue without a session check
  if (isAuthPage || isAuthApi) {
    // Continue the request for allowlisted authentication routes
    return NextResponse.next();
  }
  // Read the session token cookie sent by the browser
  const token = request.cookies.get("auth_token")?.value;
  // Verify the cookie signature and expiry before allowing access
  const user = verifyAuthToken(token);
  // Block the request when there is no valid signed-in session
  if (!user) {
    // Answer API calls with JSON instead of an HTML redirect
    if (pathname.startsWith("/api/")) {
      // Return an unauthorized JSON response for protected APIs
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Clone the current URL so its origin can be reused for the redirect
    const signinUrl = request.nextUrl.clone();
    // Send every protected page to the signin page first
    signinUrl.pathname = "/signin";
    // Drop any existing query string from the redirect target
    signinUrl.search = "";
    // Redirect the signed-out visitor to the signin page
    return NextResponse.redirect(signinUrl);
  }
  // Continue the request when the visitor has a valid session
  return NextResponse.next();
// Close the login gate proxy function
}

// Match pages and API routes while skipping static files and Next.js internals
export const config = {
  // Routes where the login gate should run
  matcher: [
    // All page routes except files with an extension and Next.js internal paths
    "/((?!.*\\..*|_next).*)",
    // The root route so the home page is gated before it opens
    "/",
    // API and tRPC routes so protected APIs also require a session
    "/(api|trpc)(.*)",
  ],
// Close the proxy matcher configuration object
};
