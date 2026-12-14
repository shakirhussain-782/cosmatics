// Import NextResponse so the route can return JSON responses
import { NextResponse } from 'next/server';

// Import bcryptjs so passwords are hashed before saving to MongoDB
import bcrypt from 'bcryptjs';

// Import the MongoDB Atlas connection helper for the cosmatics2 database
import connectDB from '../../../../lib/mongodb';

// Import the User model so registered users can be saved to MongoDB
import User from '../../../../models/User';

// Handle POST requests by registering one new user in MongoDB
export async function POST(request) {
  // Start the signup inside a try block so errors return JSON
  try {
    // Read the JSON body sent by the signup form
    const body = await request.json().catch(() => ({}));
    // Read the entered name and remove surrounding spaces
    const name = String(body.name || '').trim();
    // Read the entered email, remove spaces, and store it in lowercase
    const email = String(body.email || '').trim().toLowerCase();
    // Read the entered password exactly as typed
    const password = String(body.password || '');

    // Stop when the user did not enter a name
    if (!name) {
      // Return a validation error asking for the user name
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    // Close the name validation block
    }

    // Stop when the user did not enter an email
    if (!email) {
      // Return a validation error asking for the user email
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    // Close the email validation block
    }

    // Stop when the user did not enter a password
    if (!password) {
      // Return a validation error asking for the user password
      return NextResponse.json({ error: 'Password is required' }, { status: 400 });
    // Close the password validation block
    }

    // Connect to MongoDB Atlas using the cosmatics2 database
    await connectDB();
    // Check whether a user with this email already exists in MongoDB
    const existingUser = await User.findOne({ email });
    // Stop when the email is already registered
    if (existingUser) {
      // Return the duplicate email message for the signup page
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    // Close the duplicate email block
    }

    // Hash the plain password so the real password is never saved
    const hashedPassword = await bcrypt.hash(password, 10);
    // Save the new user with the hashed password to MongoDB
    const user = await User.create({ name, email, password: hashedPassword, role: 'client' });
    // Return success with public user fields only (never the password)
    return NextResponse.json(
      // Build the success response body sent to the signup page
      {
        // Tell the signup page the registration worked
        message: 'Signup successful',
        // Send public user details without any password data
        user: { id: user._id.toString(), name: user.name, email: user.email, role: 'client' },
      // Close the JSON response body object
      },
      // Return a created status code for the new user
      { status: 201 }
    // Close the success JSON response call
    );
  // Handle duplicate races and database errors with JSON responses
  } catch (error) {
    // Return the duplicate email message when MongoDB rejects a repeated email
    if (error.code === 11000) {
      // Return the duplicate email message for the signup page
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    // Close the duplicate key error block
    }
    // Return a server error status with a readable error message
    return NextResponse.json({ error: error.message }, { status: 500 });
  // Close the catch block for the signup handler
  }
// Close the signup POST handler function
}
