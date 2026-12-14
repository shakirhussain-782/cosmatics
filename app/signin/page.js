'use client';

// Import React hooks for the signin form state
import { useState } from 'react';

// Import the router so correct signins can be sent to the dashboard
import { useRouter } from 'next/navigation';

// Main signin page component that checks users against MongoDB
export default function SignInPage() {
  // State: string for the entered user email
  const [email, setEmail] = useState('');
  // State: string for the entered user password
  const [password, setPassword] = useState('');
  // State: selected login tab (client or admin) shown at the top of the form
  const [loginAs, setLoginAs] = useState('client');
  // State: string for API errors such as invalid credentials
  const [error, setError] = useState('');
  // State: boolean to disable the button while signin is being checked
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Router used to send successful signins to the dashboard page
  const router = useRouter();

  // Function to check the entered credentials through the signin API
  const handleSubmit = async (e) => {
    // Prevent the browser form reload on submit
    e.preventDefault();
    // Clear any previous error before submitting again
    setError('');
    // Start submitting so the button shows the checking state
    setIsSubmitting(true);
    // Start the signin request inside a try block so failures show on the page
    try {
      // Send email and password to the MongoDB signin API
      const response = await fetch('/api/auth/signin', {
        // Send the signin data as a POST request
        method: 'POST',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send the entered fields as a JSON string to the signin API
        body: JSON.stringify({ email, password, loginAs }),
      // Close the fetch options passed to the signin API
      });

      // Read the parsed API response body before checking its status
      const data = await response.json().catch(() => ({}));

      // Stop and show the API error when the credentials are wrong
      if (!response.ok) {
        // Show the API error such as Invalid email or password on the page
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
  // Close the signin submit handler function
  };

  // Render the signin page with email and password fields
  return (
    <div style={{ padding: '40px 20px', fontFamily: 'Arial, sans-serif', maxWidth: '420px', margin: '0 auto' }}>
      {/* Signin page title */}
      <h1 style={{ textAlign: 'center' }}>Sign In</h1>

      {/* Client/Admin selection tabs at the top of the login form */}
      <div style={{ display: 'flex', gap: '8px', marginTop: '16px', marginBottom: '16px' }}>
        {/* Client tab that signs in as a normal client */}
        <button type="button" aria-pressed={loginAs === 'client'} onClick={() => { setLoginAs('client'); setError(''); }} style={{ flex: 1, padding: '10px', borderRadius: '4px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', backgroundColor: loginAs === 'client' ? '#e91e63' : '#fff', color: loginAs === 'client' ? '#fff' : '#e91e63', border: '1px solid #e91e63' }}>Login as Client</button>
        {/* Admin tab that only signs in accounts with the admin role */}
        <button type="button" aria-pressed={loginAs === 'admin'} onClick={() => { setLoginAs('admin'); setError(''); }} style={{ flex: 1, padding: '10px', borderRadius: '4px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', backgroundColor: loginAs === 'admin' ? '#e91e63' : '#fff', color: loginAs === 'admin' ? '#fff' : '#e91e63', border: '1px solid #e91e63' }}>Login as Admin</button>
      {/* Close the Client/Admin selection tabs */}
      </div>

      {/* API error message such as Invalid email or password */}
      {error && (
        <div style={{ color: 'red', marginBottom: '12px', textAlign: 'center' }}>{error}</div>
      )}

      {/* Signin form that posts to the MongoDB auth API */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Email field label for the returning user */}
        <label style={{ fontWeight: 'bold' }}>Email:</label>
        {/* Email input for the returning user */}
        <input type="email" name="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '10px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }} />
        {/* Password field label for the returning user */}
        <label style={{ fontWeight: 'bold' }}>Password:</label>
        {/* Password input for the returning user */}
        <input type="password" name="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '10px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }} />
        {/* Submit button that checks the credentials in MongoDB */}
        <button type="submit" disabled={isSubmitting} style={{ padding: '12px', backgroundColor: isSubmitting ? '#999' : '#e91e63', color: 'white', border: 'none', borderRadius: '4px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontSize: '16px' }}>{isSubmitting ? 'Signing in...' : 'Sign In'}</button>
      {/* Close the signin form */}
      </form>

      {/* Link to the signup page for users without an account */}
      <p style={{ textAlign: 'center', marginTop: '16px' }}>New user? <a href="/signup" style={{ color: '#e91e63' }}>Sign up</a></p>
    {/* Close the signin page container */}
    </div>
  // Close the signin page return statement
  );
// Close the signin page component
}
