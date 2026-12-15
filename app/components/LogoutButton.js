'use client';

// Main logout button component shown on the home page navbar
export default function LogoutButton() {
  // Function that clears the session cookie and returns to signin
  const handleLogout = async () => {
    // Start the logout request inside a try block so failures still redirect
    try {
      // Ask the logout API to clear the login session cookie
      await fetch('/api/auth/logout', { method: 'POST' });
    // Redirect to signin even when the logout request itself fails
    } catch {
      // Ignore the logout request error and continue to the signin page
    }
    // Send logged-out admins back to the admin sign-in, everyone else to /login
    window.location.assign(window.location.pathname.startsWith('/admin') ? '/admin/login' : '/login');
  // Close the logout click handler function
  };

  // Render the pink logout button for the home navbar
  return <button type="button" onClick={handleLogout} className="px-4 py-2 border border-pink-600 text-pink-600 rounded-lg text-sm font-medium hover:bg-pink-50 transition-colors">Logout</button>;
// Close the logout button component
}
