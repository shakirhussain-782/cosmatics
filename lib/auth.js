// Import Node crypto for signing and verifying session tokens
import crypto from 'crypto';

// Read the signing secret from environment variables only
function getAuthSecret() {
  // Prefer an explicit auth secret, then fall back to existing env secrets
  return process.env.AUTH_SECRET || process.env.CLERK_SECRET_KEY || process.env.MONGODB_URI || '';
// Close the auth secret getter function
}

// Create a signed session token for a successfully signed-in user
export function createAuthToken(user) {
  // Build the token payload with user identity and seven day expiry
  const payload = { email: user.email, name: user.name, role: user.role === 'admin' ? 'admin' : 'client', exp: Date.now() + 7 * 24 * 60 * 60 * 1000 };
  // Encode the payload as compact base64url text for the cookie value
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  // Sign the encoded payload with HMAC so the cookie cannot be forged
  const signature = crypto.createHmac('sha256', getAuthSecret()).update(encodedPayload).digest('base64url');
  // Return the payload and signature joined by a dot separator
  return `${encodedPayload}.${signature}`;
// Close the auth token creator function
}

// Verify a session token and return its payload when the signature is valid
export function verifyAuthToken(token) {
  // Start verification inside a try block so bad cookies return null safely
  try {
    // Read the signing secret needed to check the token signature
    const secret = getAuthSecret();
    // Reject missing tokens or a missing signing secret
    if (!token || !secret) {
      // Return null when the token cannot be verified at all
      return null;
    }
    // Split the token into its encoded payload and signature parts
    const parts = token.split('.');
    // Reject tokens that do not have exactly two parts
    if (parts.length !== 2) {
      // Return null for malformed token values
      return null;
    }
    // Take the encoded payload part before the dot separator
    const encodedPayload = parts[0];
    // Take the signature part after the dot separator
    const signature = parts[1];
    // Recreate the expected HMAC signature for the encoded payload
    const expected = crypto.createHmac('sha256', secret).update(encodedPayload).digest('base64url');
    // Compare signature lengths before the constant-time comparison
    if (signature.length !== expected.length) {
      // Return null when signature lengths do not match
      return null;
    }
    // Compare the given signature with the expected signature safely
    const signaturesMatch = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    // Reject tokens whose signature does not match the payload
    if (!signaturesMatch) {
      // Return null for a forged or tampered token
      return null;
    }
    // Decode the verified payload back into an object
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    // Reject expired tokens so old signins stop working after seven days
    if (!payload.exp || payload.exp < Date.now()) {
      // Return null for an expired session token
      return null;
    }
    // Return the verified payload with email and name for the gate and home page
    return payload;
  // Return null for any decoding error in a malformed cookie
  } catch {
    // Return null instead of throwing on bad cookie values
    return null;
  // Close the catch block for token verification
  }
}

// Return the normalised role from a verified token payload (legacy tokens without a role are clients)
export function getUserRole(user) {
  // Treat only an explicit admin role as admin and everyone else as a client
  return user && user.role === 'admin' ? 'admin' : 'client';
// Close the role reader function
}

// Return true only when a verified token payload belongs to an admin account
export function hasAdminRole(user) {
  // Admin access requires the admin role stored in the signed token
  return getUserRole(user) === 'admin';
// Close the admin role checker function
}
