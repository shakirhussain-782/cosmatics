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
  // State for selected role: Owner or Staff
  const [role, setRole] = useState('Owner');
  // State for error message shown on failed login
  const [error, setError] = useState('');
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

  // Handle role selection change
  const handleRoleChange = (e) => {
    // Save selected role value
    setRole(e.target.value);
    // Clear previous error on user input
    setError('');
  };

  // Handle login form submission
  const handleSubmit = (e) => {
    // Prevent default form reload
    e.preventDefault();
    // Clear previous error
    setError('');

    // Validate that username and password are not empty
    if (!username || username.trim() === '' || !password || password.trim() === '') {
      // Show error if username or password is empty
      setError('Please enter username and password');
      return;
    }

    // Save login info in localStorage
    localStorage.setItem('isLoggedIn', 'true');
    // Save user role in localStorage
    localStorage.setItem('userRole', role);
    // Navigate to dashboard page after login
    router.push('/dashboard');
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

        {/* Error message shown when login fails */}
        {error && (
          <div className="mb-6 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username label */}
          <label className="block text-sm font-medium text-gray-700">Username</label>
          {/* Username input field */}
          <input
            type="text"
            placeholder="Enter your username"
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

          {/* Role selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={role}
              onChange={handleRoleChange}
              className="w-full px-3 py-2 border border-pink-200 rounded-md bg-pink-50 text-sm focus:outline-none focus:ring-2 focus:ring-pink-600"
            >
              <option value="Owner">Owner</option>
              <option value="Staff">Staff</option>
            </select>
          </div>

          {/* Big pink Login button */}
          <button
            type="submit"
            className="w-full px-4 py-3 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors"
          >
            Login
          </button>
        </form>

        {/* Small text below showing role permissions */}
        <div className="mt-6 text-center text-xs text-gray-500">
          Owner can see all, Staff can only see customers
        </div>
      </div>
    </div>
  );
}
