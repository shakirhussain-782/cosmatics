'use client';

// Import React hooks for loading the admin name and product count
import { useEffect, useState } from 'react';

// Import the logout button that clears the session and returns to signin
import LogoutButton from '../components/LogoutButton';

// Main admin panel page shown right after a verified admin login
export default function AdminPanelPage() {
  // State: display name of the signed-in admin account
  const [adminName, setAdminName] = useState('');
  // State: number of saved products (null while still loading)
  const [productCount, setProductCount] = useState(null);

  // Load the admin name and product count when the panel mounts
  useEffect(() => {
    // Define the async loader that reads the current admin from the session API
    const loadAdmin = async () => {
      // Start the session request inside a try block so failures only hide the name
      try {
        // Read the signed-in user from the auth session API
        const response = await fetch('/api/auth/me');
        // Stop silently when there is no valid admin session to read
        if (!response.ok) {
          // Exit the admin loader without showing a name
          return;
        // Close the failed session response block
        }
        // Read the parsed session response body
        const data = await response.json();
        // Show the signed-in admin name in the panel heading area
        setAdminName(data.user?.name || '');
      // Ignore session read failures and keep the generic welcome text
      } catch {
        // Keep the admin name empty when the session cannot be read
        setAdminName('');
      // Close the catch block for the admin name loader
      }
    // Close the async admin name loader function
    };

    // Define the async loader that counts saved products for the products card
    const loadProductCount = async () => {
      // Start the count request inside a try block so failures only hide the count
      try {
        // Read every saved product from the products API
        const response = await fetch('/api/products');
        // Stop silently when the products API does not answer successfully
        if (!response.ok) {
          // Exit the count loader without showing a number
          return;
        // Close the failed products response block
        }
        // Read the parsed products response body
        const data = await response.json();
        // Show how many products the admin currently manages
        setProductCount(Array.isArray(data) ? data.length : 0);
      // Ignore count failures and keep the products card without a number
      } catch {
        // Keep the product count empty when products cannot be counted
        setProductCount(null);
      // Close the catch block for the product count loader
      }
    // Close the async product count loader function
    };

    // Start loading the signed-in admin name
    loadAdmin();
    // Start loading the saved product count
    loadProductCount();
  // Run the panel loaders only once when the admin page mounts
  }, []);

  // Render the admin panel with shortcuts to every admin-only area
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Admin panel heading row with the headings pinned left and logout pinned right */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        {/* Admin page heading for the admin-only panel */}
        <h1 style={{ color: '#e91e63', margin: 0 }}>Admin Panel</h1>
        {/* Logout button that clears the admin session */}
        <LogoutButton />
      {/* Close the admin panel heading row */}
      </div>

      {/* Welcome line naming the signed-in admin when the session provided one */}
      <p style={{ color: '#555', marginTop: '12px' }}>Welcome{adminName ? `, ${adminName}` : ''}. This area is for admins only — manage your shop from here.</p>

      {/* Admin shortcuts grid linking to product and order management */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '24px' }}>
        {/* Card linking to the admin products page for add, edit, and delete */}
        <a href="/admin/products" style={{ flex: '1 1 260px', padding: '20px', border: '1px solid #ffe0ec', borderRadius: '12px', textDecoration: 'none', color: '#333' }}>
          {/* Products card heading */}
          <h2 style={{ color: '#e91e63', marginTop: 0 }}>Manage Products</h2>
          {/* Products card description of the admin product actions */}
          <p style={{ marginBottom: productCount === null ? 0 : '8px' }}>Add, edit or delete products.</p>
          {/* Saved product count shown on the products card after loading */}
          {productCount !== null && (<p style={{ color: '#e91e63', fontWeight: 'bold', margin: 0 }}>{productCount} saved product{productCount === 1 ? '' : 's'}</p>)}
        {/* Close the manage products card link */}
        </a>

        {/* Card linking to the CSV upload page for bulk product creation */}
        <a href="/admin/products/upload" style={{ flex: '1 1 260px', padding: '20px', border: '1px solid #ffe0ec', borderRadius: '12px', textDecoration: 'none', color: '#333' }}>
          {/* CSV upload card heading */}
          <h2 style={{ color: '#e91e63', marginTop: 0 }}>Upload Products via CSV</h2>
          {/* CSV upload card description of the bulk import action */}
          <p style={{ margin: 0 }}>Bulk-add products from a CSV file.</p>
        {/* Close the CSV upload card link */}
        </a>

        {/* Card linking to the orders page for order and billing management */}
        <a href="/orders" style={{ flex: '1 1 260px', padding: '20px', border: '1px solid #ffe0ec', borderRadius: '12px', textDecoration: 'none', color: '#333' }}>
          {/* Orders card heading */}
          <h2 style={{ color: '#e91e63', marginTop: 0 }}>Manage Orders</h2>
          {/* Orders card description of the order management actions */}
          <p style={{ margin: 0 }}>Create and manage customer orders and billing.</p>
        {/* Close the manage orders card link */}
        </a>
      {/* Close the admin shortcuts grid */}
      </div>

      {/* Shortcut links back to the client-facing shopping area */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '24px' }}>
        {/* Link to the client dashboard viewed by customers */}
        <a href="/dashboard" style={{ padding: '8px 14px', border: '1px solid #ccc', color: '#555', borderRadius: '20px', textDecoration: 'none', fontSize: '14px' }}>View Client Home</a>
      {/* Close the client shortcut links row */}
      </div>
    {/* Close the admin panel page container */}
    </div>
  // Close the admin panel page return statement
  );
// Close the admin panel page component
}
