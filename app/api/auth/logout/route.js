// Import NextResponse so the route can return JSON responses
import { NextResponse } from 'next/server';

// Handle POST requests by clearing the login session cookie
export async function POST() {
  // Build the logout success JSON response for the client
  const response = NextResponse.json({ message: 'Logged out' });
  // Clear the session cookie so the login gate blocks pages again
  response.cookies.set('auth_token', '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  // Return the logout response together with the cleared cookie
  return response;
// Close the logout POST handler function
}
