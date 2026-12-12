'use client';

// Import React hooks for managing state and side effects
import { useState, useEffect } from 'react';

// MongoDB connection URI from environment variable with local fallback
const MONGODB_URI = process.env.NEXT_PUBLIC_MONGODB_URI || 'mongodb://localhost:27017/cosmatics';

// Customer model fields: name, phone, total orders, and linked orders reference
const customerFields = ['name', 'phone', 'totalOrders', 'orders'];

// Initial empty customer array simulating a MongoDB collection
const initialCustomers = [];

export default function CustomersPage() {
  // State for list of customers fetched from database
  const [customers, setCustomers] = useState([]);
  // State for loading status while fetching customers
  const [loading, setLoading] = useState(true);
  // State for error messages from database operations
  const [error, setError] = useState('');
  // State for currently logged in user session (null if not logged in)
  const [currentUser, setCurrentUser] = useState(null);
  // State for new customer form name input
  const [name, setName] = useState('');
  // State for new customer form phone input
  const [phone, setPhone] = useState('');
  // State for edit mode customer id being edited
  const [editingId, setEditingId] = useState(null);
  // State for edit form name input
  const [editName, setEditName] = useState('');
  // State for edit form phone input
  const [editPhone, setEditPhone] = useState('');
  // State to show or hide the login form
  const [showLogin, setShowLogin] = useState(true);

  // Check if current user has Owner role
  const isOwner = currentUser && currentUser.role === 'Owner';
  // Check if current user has Staff role
  const isStaff = currentUser && currentUser.role === 'Staff';

  // Load customers from MongoDB on component mount
  useEffect(() => {
    // Async function to read customers from database
    const loadCustomers = async () => {
      try {
        // TODO: fetch from GET /api/customers route handler connected to MongoDB
        // Simulate reading customers from MongoDB collection
        const data = initialCustomers;
        // Update customers state with fetched data
        setCustomers(data);
      } catch (err) {
        // Save error message if loading fails
        setError(err.message);
      } finally {
        // Finished loading customers
        setLoading(false);
      }
    };

    // Start loading customers
    loadCustomers();
  }, []);

  // Handle login form submission
  const handleLogin = (e) => {
    // Prevent page reload on form submit
    e.preventDefault();
    // TODO: validate credentials against database and create session
    // Set session user as Owner for demo purposes
    setCurrentUser({ name: 'Owner User', role: 'Owner' });
    // Hide login form after successful login
    setShowLogin(false);
  };

  // Handle logout to end user session
  const handleLogout = () => {
    // Clear current user session
    setCurrentUser(null);
    // Show login form again after logout
    setShowLogin(true);
  };

  // Handle name input change for add customer form
  const handleNameChange = (e) => {
    // Save typed name value
    setName(e.target.value);
  };

  // Handle phone input change for add customer form
  const handlePhoneChange = (e) => {
    // Save typed phone value
    setPhone(e.target.value);
  };

  // Create a new customer in the database
  const handleAddCustomer = (e) => {
    // Prevent page reload on form submit
    e.preventDefault();
    // Only Owner can create customers
    if (!isOwner) {
      // Show error if Staff tries to create
      setError('Only Owner can add customers');
      return;
    }
    // Validate that name is not empty
    if (!name || name.trim() === '') {
      // Show validation error for empty name
      setError('Name is required');
      return;
    }
    // Validate that phone is not empty
    if (!phone || phone.trim() === '') {
      // Show validation error for empty phone
      setError('Phone is required');
      return;
    }
    // Create new customer object following the Customer model
    const newCustomer = {
      id: Date.now().toString(),
      name,
      phone,
      totalOrders: 0,
      orders: [] // Reference to linked orders
    };
    // TODO: POST to /api/customers route handler to save in MongoDB
    // Add new customer to customers state
    setCustomers([...customers, newCustomer]);
    // Clear form fields after creating
    setName('');
    setPhone('');
  };

  // Handle edit name input change
  const handleEditNameChange = (e) => {
    // Save edited name value
    setEditName(e.target.value);
  };

  // Handle edit phone input change
  const handleEditPhoneChange = (e) => {
    // Save edited phone value
    setEditPhone(e.target.value);
  };

  // Update an existing customer in the database
  const handleUpdateCustomer = () => {
    // Only Owner can update customers
    if (!isOwner) {
      // Show error if Staff tries to update
      setError('Only Owner can edit customers');
      return;
    }
    // Find the customer being edited
    const customer = customers.find(c => c.id === editingId);
    // Exit if customer not found
    if (!customer) return;
    // Create updated customer object with new values
    const updatedCustomer = { ...customer, name: editName, phone: editPhone };
    // TODO: PUT to /api/customers/:id route handler to update in MongoDB
    // Replace old customer with updated customer in state
    setCustomers(customers.map(c => c.id === editingId ? updatedCustomer : c));
    // Exit edit mode after updating
    setEditingId(null);
    setEditName('');
    setEditPhone('');
  };

  // Delete a customer from the database
  const handleDeleteCustomer = (id) => {
    // Only Owner can delete customers
    if (!isOwner) {
      // Show error if Staff tries to delete
      setError('Only Owner can delete customers');
      return;
    }
    // Confirm deletion before removing
    if (!window.confirm('Are you sure you want to delete this customer?')) {
      // Exit if user cancels deletion
      return;
    }
    // TODO: DELETE from /api/customers/:id route handler to remove from MongoDB
    // Remove customer from customers state by id
    setCustomers(customers.filter(c => c.id !== id));
  };

  // Start editing an existing customer
  const handleEditCustomer = (customer) => {
    // Only Owner can edit customers
    if (!isOwner) {
      // Show error if Staff tries to edit
      setError('Only Owner can edit customers');
      return;
    }
    // Set editing id and populate edit form fields
    setEditingId(customer.id);
    setEditName(customer.name);
    setEditPhone(customer.phone);
  };

  // Cancel editing and clear edit form
  const handleCancelEdit = () => {
    // Exit edit mode
    setEditingId(null);
    setEditName('');
    setEditPhone('');
  };

  // Show login page if user is not authenticated
  if (!currentUser) {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '400px', margin: '0 auto' }}>
        {/* Page heading */}
        <h1>Login</h1>
        {/* Login form with role selection */}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Username label */}
          <label>Username</label>
          {/* Username input field */}
          <input type="text" required style={{ padding: '8px' }} />
          {/* Password label */}
          <label>Password</label>
          {/* Password input field */}
          <input type="password" required style={{ padding: '8px' }} />
          {/* Role label */}
          <label>Role</label>
          {/* Role dropdown for Owner or Staff */}
          <select style={{ padding: '8px' }}>
            <option value="Owner">Owner</option>
            <option value="Staff">Staff</option>
          </select>
          {/* Submit button to log in */}
          <button type="submit" style={{ padding: '8px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Login</button>
        </form>
        {/* Role description note */}
        <p>Owner can see all and manage customers. Staff can only see customers.</p>
      </div>
    );
  }

  // Show loading state while fetching customers
  if (loading) return <div>Loading customers...</div>;

  // Show error state if database operation failed
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  // Render the customers page after login
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header with title and logout button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        {/* Customers page title */}
        <h1>Customers</h1>
        {/* Logout button showing current user role */}
        <button onClick={handleLogout} style={{ padding: '8px 16px' }}>Logout ({currentUser.role})</button>
      </div>

      {/* Add customer form - Owner only */}
      {isOwner && (
        <section style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
          {/* Section heading */}
          <h2>Add New Customer</h2>
          {/* Form to create a new customer */}
          <form onSubmit={handleAddCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Name input field */}
            <input
              type="text"
              placeholder="Customer name"
              value={name}
              onChange={handleNameChange}
              style={{ padding: '8px' }}
            />
            {/* Phone input field */}
            <input
              type="text"
              placeholder="Phone"
              value={phone}
              onChange={handlePhoneChange}
              style={{ padding: '8px' }}
            />
            {/* Submit button to add customer */}
            <button type="submit" style={{ padding: '8px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add Customer</button>
          </form>
        </section>
      )}

      {/* Customers list section */}
      <section>
        {/* List heading */}
        <h2>Customer List</h2>
        {/* Show message when no customers available */}
        {customers.length === 0 ? (
          <p>No customers found</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            {/* Table header row */}
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd' }}>
                <th style={{ textAlign: 'left', padding: '10px' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '10px' }}>Phone</th>
                <th style={{ textAlign: 'left', padding: '10px' }}>Total Orders</th>
                {/* Actions column shown only for Owner */}
                {isOwner && <th style={{ textAlign: 'left', padding: '10px' }}>Actions</th>}
              </tr>
            </thead>
            {/* Table body with customer rows */}
            <tbody>
              {customers.map(customer => (
                <tr key={customer.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{customer.name}</td>
                  <td style={{ padding: '10px' }}>{customer.phone}</td>
                  <td style={{ padding: '10px' }}>{customer.totalOrders}</td>
                  {/* Action buttons shown only for Owner */}
                  {isOwner && (
                    <td style={{ padding: '10px' }}>
                      <button
                        onClick={() => handleEditCustomer(customer)}
                        style={{ marginRight: '5px', padding: '5px 10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCustomer(customer.id)}
                        style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Edit customer form - Owner only */}
      {isOwner && editingId && (
        <section style={{ marginTop: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
          {/* Section heading */}
          <h2>Edit Customer</h2>
          {/* Form to update an existing customer */}
          <form style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Edit name input field */}
            <input
              type="text"
              placeholder="Customer name"
              value={editName}
              onChange={handleEditNameChange}
              style={{ padding: '8px' }}
            />
            {/* Edit phone input field */}
            <input
              type="text"
              placeholder="Phone"
              value={editPhone}
              onChange={handleEditPhoneChange}
              style={{ padding: '8px' }}
            />
            {/* Save and cancel buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleUpdateCustomer}
                style={{ padding: '8px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                style={{ padding: '8px' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Staff restriction notice */}
      {isStaff && (
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff3cd', color: '#856404', borderRadius: '4px' }}>
          Notice: Staff can only view customers. Add, edit, and delete are restricted to Owner.
        </div>
      )}
    </div>
  );
}
