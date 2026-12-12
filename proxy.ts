// Import Clerk middleware so authentication runs on matched requests
import { clerkMiddleware } from "@clerk/nextjs/server";

// Run Clerk authentication middleware as the Next.js proxy for this project
export default clerkMiddleware();

// Match pages and API routes while skipping static files and Next.js internals
export const config = {
  // Routes where Clerk middleware should run
  matcher: [
    // All page routes except files with an extension and Next.js internal paths
    "/((?!.*\\..*|_next).*)",
    // The root route so the home page also carries the Clerk session
    "/",
    // API and tRPC routes so server requests can read the Clerk session
    "/(api|trpc)(.*)",
  ],
// Close the proxy matcher configuration object
};
