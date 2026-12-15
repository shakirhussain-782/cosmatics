// Import filesystem helpers so .env.local can be loaded without extra packages
import { existsSync, readFileSync } from 'fs';
// Import mongoose so this script can reach the same MongoDB Atlas database
import mongoose from 'mongoose';
// Import the User model so role updates use the same schema as the app
import User from '../models/User.js';

// Load KEY=VALUE lines from .env.local or .env into process.env when unset
for (const file of ['.env.local', '.env']) {
  // Skip env files that do not exist in this project folder
  if (!existsSync(file)) continue;
  // Read every line of the env file so MONGODB_URI becomes available
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    // Match only simple KEY=VALUE lines and ignore comments or blank lines
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    // Skip lines that are not simple key value pairs
    if (!match) continue;
    // Keep values already set by the shell or hosting environment
    if (process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  // Close the loop over every env file line
  }
// Close the loop over local env files
}

// Read the account email passed on the command line
const email = String(process.argv[2] || '').trim().toLowerCase();
// Treat the --client flag as a request to remove admin access again
const demote = process.argv.includes('--client');
// Decide which role this run should store on the account
const role = demote ? 'client' : 'admin';

// Stop with usage help when no email argument was provided
if (!email) {
  // Print the exact command the developer should run instead
  console.error('Usage: node scripts/make-admin.mjs <email>   (add --client to remove admin access)');
  // Exit nonzero so the failure is visible to the developer
  process.exit(1);
// Close the missing email block
}

// Stop when the MongoDB connection string is not configured
if (!process.env.MONGODB_URI) {
  // Explain which environment variable must be set before running this script
  console.error('Missing MONGODB_URI. Set it in .env.local first.');
  // Exit nonzero so the failure is visible to the developer
  process.exit(1);
// Close the missing connection string block
}

// Connect to the cosmatics2 database used by the whole app
await mongoose.connect(process.env.MONGODB_URI, { dbName: 'cosmatics2' });

// Update the matching account role and return the fresh document
const user = await User.findOneAndUpdate({ email }, { $set: { role } }, { returnDocument: 'after' });

// Stop when no account exists for the entered email
if (!user) {
  // Tell the developer the account must sign up before it can become admin
  console.error(`No account found for ${email}. Create that account in MongoDB first, then run this again.`);
  // Disconnect before exiting so no database handle stays open
  await mongoose.disconnect();
  // Exit nonzero so the failure is visible to the developer
  process.exit(1);
// Close the unknown account block
}

// Confirm the role change for the developer running this script
console.log(`${demote ? 'Removed admin access from' : 'Granted admin access to'} ${user.email} (${user.name}). Role is now: ${user.role}`);
// Close the MongoDB connection before the script ends
await mongoose.disconnect();
