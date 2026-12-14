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
  // Stop with unauthorized when there is no valid signed-in session
  if (!user) {
    // Return an unauthorized JSON response for signed-out visitors
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // Return the signed-in user name and email for the client dashboard
  return NextResponse.json({ user: { name: user.name, email: user.email, role: user.role === 'admin' ? 'admin' : 'client' } });
// Close the current user GET handler function
}
