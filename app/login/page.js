'use client';

// Import React hooks for state management
import { useState } from 'react';
// Import Next.js router for client-side navigation after login
import { useRouter } from 'next/navigation';

// Login page for Cosmatics shop authentication
export default function LoginPage() {
  // State for username input value
  const [username, setUsername] = useState('');
  // State for password input value
  const [password, setPassword] = useState('');
  // State for selected login tab: client or admin
  const [loginAs, setLoginAs] = useState('client');
  // State for error message shown on failed login
  const [error, setError] = useState('');
  // State to disable the button while the signin request is being checked
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Next.js router for client-side navigation after login
  const router = useRouter();

  // Handle username input change
  const handleUsernameChange = (e) => {
    // Save typed username value
    setUsername(e.target.value);
    // Clear previous error on user input
    setError('');
  };

  // Handle password input change
  const handlePasswordChange = (e) => {
    // Save typed password value
    setPassword(e.target.value);
    // Clear previous error on user input
    setError('');
  };

  // Handle Client/Admin tab selection
  const handleLoginAsChange = (value) => {
    // Save the selected tab value
    setLoginAs(value);
    // Clear previous error when switching tabs
    setError('');
  };

  // Handle login form submission
  const handleSubmit = async (e) => {
    // Prevent default form reload
    e.preventDefault();
    // Clear previous error
    setError('');

    // Validate that username and password are not empty
    if (!username || username.trim() === '' || !password || password.trim() === '') {
      // Show error if username or password is empty
      setError('Please enter email and password');
      return;
    }

    // Start submitting so the button shows the checking state
    setIsSubmitting(true);
    // Start the signin request inside a try block so failures show on the page
    try {
      // Send the entered email, password, and selected tab to the real signin API
      const response = await fetch('/api/auth/signin', {
        // Send the signin data as a POST request
        method: 'POST',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send the entered fields as a JSON string to the signin API
        body: JSON.stringify({ email: username.trim(), password, loginAs }),
      // Close the fetch options passed to the signin API
      });

      // Read the parsed API response body before checking its status
      const data = await response.json().catch(() => ({}));

      // Stop and show the API error when the credentials or role are wrong
      if (!response.ok) {
        // Show the API error such as Invalid email or password
        setError(data.error || 'Invalid email or password');
        // Exit the submit handler after showing the signin error
        return;
      }

      // Send clients to the client home screen and verified admins straight to the Admin Panel
      router.push(loginAs === 'admin' ? '/admin' : '/dashboard');
    // Handle network failures while calling the signin API
    } catch (err) {
      // Show the signin failure message on the page
      setError(err.message || 'Invalid email or password');
    // Finish the submitting state after success or failure
    } finally {
      // Stop the submitting indicator after the request finishes
      setIsSubmitting(false);
    // Close the finally block for the signin request
    }
  };

  // Render the login page
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-rose-100 flex items-center justify-center px-4 py-10">
      {/* Login card container */}
      <div className="max-w-md w-full bg-white/95 rounded-3xl shadow-[0_20px_50px_rgba(219,39,119,0.18)] border-2 border-pink-400 p-8 ring-4 ring-pink-100">
        {/* Page heading */}
        <div className="text-center mb-8">
          {/* Shop logo */}
          <div className="inline-block rounded-2xl bg-pink-50 border border-pink-200 px-5 py-3">
            <span className="text-2xl font-bold text-pink-600">Cosmatics</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Login</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Client/Admin selection tabs at the top of the login form */}
        <div className="flex gap-2 mb-6">
          {/* Client tab that signs in as a normal client */}
          <button type="button" aria-pressed={loginAs === 'client'} onClick={() => handleLoginAsChange('client')} className={`flex-1 px-3 py-2 rounded-md text-sm font-medium border transition-colors ${loginAs === 'client' ? 'bg-pink-600 text-white border-pink-600' : 'bg-white text-pink-600 border-pink-600 hover:bg-pink-50'}`}>Login as Client</button>
          {/* Admin tab that only signs in accounts with the admin role */}
          <button type="button" aria-pressed={loginAs === 'admin'} onClick={() => handleLoginAsChange('admin')} className={`flex-1 px-3 py-2 rounded-md text-sm font-medium border transition-colors ${loginAs === 'admin' ? 'bg-pink-600 text-white border-pink-600' : 'bg-white text-pink-600 border-pink-600 hover:bg-pink-50'}`}>Login as Admin</button>
        {/* Close the Client/Admin selection tabs */}
        </div>

        {/* Error message shown when login fails */}
        {error && (
          <div className="mb-6 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email label */}
          <label className="block text-sm font-medium text-gray-700">Email</label>
          {/* Email input field */}
          <input
            type="email"
            placeholder="Enter your email"
            value={username}
            onChange={handleUsernameChange}
            className="w-full px-3 py-2 border border-pink-200 rounded-md bg-pink-50 text-sm focus:outline-none focus:ring-2 focus:ring-pink-600"
          />

          {/* Password label */}
          <label className="block text-sm font-medium text-gray-700">Password</label>
          {/* Password input field */}
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={handlePasswordChange}
            className="w-full px-3 py-2 border border-pink-200 rounded-md bg-pink-50 text-sm focus:outline-none focus:ring-2 focus:ring-pink-600"
          />

          {/* Big pink Login button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-4 py-3 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        {/* Small text below explaining the Admin tab account requirement */}
        <div className="mt-6 text-center text-xs text-gray-500">
          Use the Admin tab only with an admin account
        </div>
      </div>
    </div>
  );
}
