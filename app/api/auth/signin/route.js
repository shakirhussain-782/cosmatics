// Import NextResponse so the route can return JSON responses
import { NextResponse } from 'next/server';

// Import bcryptjs so the entered password can be checked against its hash
import bcrypt from 'bcryptjs';

// Import the MongoDB Atlas connection helper for the cosmatics2 database
import connectDB from '../../../../lib/mongodb';

// Import the User model so registered users can be checked in MongoDB
import User from '../../../../models/User';

// Import the token helper that creates the signed login session cookie
import { createAuthToken } from '../../../../lib/auth';

// Handle POST requests by checking email and password against MongoDB
export async function POST(request) {
  // Start the signin inside a try block so errors return JSON
  try {
    // Read the JSON body sent by the signin form
    const body = await request.json().catch(() => ({}));
    // Read the entered email, remove spaces, and compare it in lowercase
    const email = String(body.email || '').trim().toLowerCase();
    // Read the entered password exactly as typed
    const password = String(body.password || '');
    // Read the selected login tab so admin signins can be checked against the account role
    const loginAs = String(body.loginAs || 'client').toLowerCase() === 'admin' ? 'admin' : 'client';

    // Stop when email or password is missing from the signin form
    if (!email || !password) {
      // Return the same invalid credentials message for any wrong attempt
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    // Close the missing credentials block
    }

    // Connect to MongoDB Atlas using the cosmatics2 database
    await connectDB();
    // Find the user by email and include the hidden hashed password field
    const user = await User.findOne({ email }).select('+password');

    // Stop when no account exists for the entered email
    if (!user) {
      // Return the invalid credentials message without revealing account details
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    // Close the unknown email block
    }

    // Compare the entered password with the saved bcrypt hash
    const passwordMatches = await bcrypt.compare(password, user.password);
    // Stop when the entered password does not match the saved hash
    if (!passwordMatches) {
      // Return the invalid credentials message for a wrong password
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    // Close the wrong password block
    }

    // Stop admin-tab signins when the account does not have the admin role
    if (loginAs === 'admin' && user.role !== 'admin') {
      // Return forbidden without setting any session cookie for normal accounts
      return NextResponse.json({ error: 'This account does not have admin access. Please sign in as a client.' }, { status: 403 });
    // Close the non-admin block
    }

    // Give the session the role matching the selected tab (client tab always stays a client session)
    const sessionRole = loginAs === 'admin' ? 'admin' : 'client';

    // Build the success JSON response for the signed-in user
    const response = NextResponse.json({
      // Tell the signin page the credentials were accepted
      message: 'Signin successful',
      // Send public user details without any password data
      user: { id: user._id.toString(), name: user.name, email: user.email, role: sessionRole },
    // Close the JSON response body object
    });
    // Create the signed session token stored in the login cookie
    const token = createAuthToken({ email: user.email, name: user.name, role: sessionRole });
    // Set the httpOnly session cookie checked by the login gate proxy
    response.cookies.set('auth_token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    // Return the success response together with the session cookie
    return response;
  // Handle validation and database errors with JSON responses
  } catch (error) {
    // Return a server error status with a readable error message
    return NextResponse.json({ error: error.message }, { status: 500 });
  // Close the catch block for the signin handler
  }
// Close the signin POST handler function
}
