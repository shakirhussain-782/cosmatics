// Import mongoose so this file can define the User schema
import mongoose from 'mongoose';

// Define the User schema saved in the cosmatics2 database
const userSchema = new mongoose.Schema(
  // Define every field a registered user can store
  {
    // Store the display name entered by the user on the signup page
    name: { type: String, required: true, trim: true },
    // Store the unique login email entered by the user
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // Store only the bcrypt hash of the password, never the plain password
    password: { type: String, required: true, select: false },
    // Store the account role: clients use /login, admins use /admin/login (client by default)
    role: { type: String, enum: ['client', 'admin'], default: 'client' },
  // Close the schema fields object definition
  },
  // Let mongoose maintain createdAt and updatedAt timestamps automatically
  { timestamps: true }
);

// Reuse the User model after hot reloads and create it on first use
const User = mongoose.models.User || mongoose.model('User', userSchema);

// Export the User model for the auth API routes
export default User;
