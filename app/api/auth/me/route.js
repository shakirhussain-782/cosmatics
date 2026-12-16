// Import NextResponse so the route can return JSON responses
import { NextResponse } from 'next/server';

// Import the token verifier that checks the login session cookie
import { verifyAuthToken } from '../../../../lib/auth';

// Handle GET requests by returning the signed-in user for the dashboard
export function GET(request) {
  // Read the session token cookie sent by the browser
  const token = request.cookies.get('auth_token')?.value;
  // Verify the cookie signature and expiry before trusting its user
  const user = verifyAuthToken(token);
  // Return null user with 200 so public pages checking session state do not trigger 401 console errors
  if (!user) {
    return NextResponse.json({ user: null });
  }
  // Return the signed-in user name and email for the client dashboard
  return NextResponse.json({ user: { name: user.name, email: user.email, role: user.role === 'admin' ? 'admin' : 'client' } });
// Close the current user GET handler function
}
