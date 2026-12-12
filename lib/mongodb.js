// Import mongoose so this project can talk to MongoDB Atlas
import mongoose from 'mongoose';

// Read the MongoDB Atlas connection string from the Vercel environment variable
const uri = process.env.MONGODB_URI;

// Set the database name to cosmatics2 for this second project only
const databaseName = 'cosmatics2';

// Reuse a cached mongoose connection across hot reloads and requests
let cached = global.mongoose;

// Create the cache object when it does not exist yet
if (!cached) {
  // Store an empty connection cache on the global scope
  cached = global.mongoose = { conn: null, promise: null };
}

// Connect to MongoDB Atlas and always use the cosmatics2 database
async function connectDB() {
  // Return the existing connection when MongoDB is already connected
  if (cached.conn) {
    // Return the cached connection so later requests stay fast
    return cached.conn;
  }

  // Stop with a clear message when the Vercel environment variable is missing
  if (!uri) {
    // Throw an error that tells the developer to set MONGODB_URI in Vercel
    throw new Error('Missing MONGODB_URI environment variable. Set it in Vercel for the cosmatics project.');
  }

  // Create the connection promise only when no connection attempt exists
  if (!cached.promise) {
    // Start connecting to MongoDB Atlas with the cosmatics2 database name
    cached.promise = mongoose.connect(uri, { dbName: databaseName });
  }

  // Wait for the connection promise to finish successfully
  cached.conn = await cached.promise;

  // Return the ready mongoose connection to the caller
  return cached.conn;
}

// Export the database helper for server-side files only
export default connectDB;
