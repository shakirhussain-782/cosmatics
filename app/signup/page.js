'use client';

// Import React hooks for the signup form state
import { useState } from 'react';

// Import the router so successful signups can be sent to the signin page
import { useRouter } from 'next/navigation';

// Main signup page component that registers users in MongoDB
export default function SignUpPage() {
  // State: string for the entered user name
  const [name, setName] = useState('');
  // State: string for the entered user email
  const [email, setEmail] = useState('');
  // State: string for the entered user password
  const [password, setPassword] = useState('');
  // State: string for API errors such as a duplicate email
  const [error, setError] = useState('');
  // State: string for the success message after signup
  const [message, setMessage] = useState('');
  // State: boolean to disable the button while signup is saving
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Router used to send newly registered users to the signin page
  const router = useRouter();

  // Function to save the entered user through the signup API
  const handleSubmit = async (e) => {
    // Prevent the browser form reload on submit
    e.preventDefault();
    // Clear any previous error before submitting again
    setError('');
    // Clear any previous success message before submitting again
    setMessage('');
    // Start submitting so the button shows the saving state
    setIsSubmitting(true);
    // Start the signup request inside a try block so failures show on the page
    try {
      // Send name, email, and password to the MongoDB signup API
      const response = await fetch('/api/auth/signup', {
        // Send the signup data as a POST request
        method: 'POST',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send the entered fields as a JSON string to the signup API
        body: JSON.stringify({ name, email, password }),
      // Close the fetch options passed to the signup API
      });

      // Read the parsed API response body before checking its status
      const data = await response.json().catch(() => ({}));

      // Stop and show the API error when signup did not succeed
      if (!response.ok) {
        // Show the API error such as Email already exists on the page
        setError(data.error || 'Signup failed');
        // Exit the submit handler after showing the signup error
        return;
      }

      // Show the success message returned by the signup API
      setMessage(data.message || 'Signup successful');
      // Clear the name field after the user is saved
      setName('');
      // Clear the email field after the user is saved
      setEmail('');
      // Clear the password field after the user is saved
      setPassword('');
      // Send the newly registered user to the signin page
      router.push('/signin');
    // Handle network failures while calling the signup API
    } catch (err) {
      // Show the signup failure message on the page
      setError(err.message || 'Signup failed');
    // Finish the submitting state after success or failure
    } finally {
      // Stop the submitting indicator after the request finishes
      setIsSubmitting(false);
    // Close the finally block for the signup request
    }
  // Close the signup submit handler function
  };

  // Render the signup page with name, email, and password fields
  return (
    <div style={{ padding: '40px 20px', fontFamily: 'Arial, sans-serif', maxWidth: '420px', margin: '0 auto' }}>
      {/* Signup page title */}
      <h1 style={{ textAlign: 'center' }}>Sign Up</h1>

      {/* API error message such as Email already exists */}
      {error && (
        <div style={{ color: 'red', marginBottom: '12px', textAlign: 'center' }}>{error}</div>
      )}

      {/* Success message shown after the user is saved to MongoDB */}
      {message && (
        <div style={{ color: 'green', marginBottom: '12px', textAlign: 'center' }}>{message}</div>
      )}

      {/* Signup form that posts to the MongoDB auth API */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Name field label for the new user */}
        <label style={{ fontWeight: 'bold' }}>Name:</label>
        {/* Name input for the new user */}
        <input type="text" name="name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: '10px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }} />
        {/* Email field label for the new user */}
        <label style={{ fontWeight: 'bold' }}>Email:</label>
        {/* Email input for the new user */}
        <input type="email" name="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '10px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }} />
        {/* Password field label for the new user */}
        <label style={{ fontWeight: 'bold' }}>Password:</label>
        {/* Password input for the new user */}
        <input type="password" name="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '10px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }} />
        {/* Submit button that saves the user to MongoDB */}
        <button type="submit" disabled={isSubmitting} style={{ padding: '12px', backgroundColor: isSubmitting ? '#999' : '#e91e63', color: 'white', border: 'none', borderRadius: '4px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontSize: '16px' }}>{isSubmitting ? 'Signing up...' : 'Sign Up'}</button>
      {/* Close the signup form */}
      </form>

      {/* Link to the signin page for users who already have an account */}
      <p style={{ textAlign: 'center', marginTop: '16px' }}>Already have an account? <a href="/signin" style={{ color: '#e91e63' }}>Sign in</a></p>
    {/* Close the signup page container */}
    </div>
  // Close the signup page return statement
  );
// Close the signup page component
}
