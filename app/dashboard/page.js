'use client';

// Import React hooks for state management
import { useState } from 'react';

// Local dummy product data instead of API fetch
const dummyProducts = [
  { id: '1', name: 'Lipstick', price: 1200 },
  { id: '2', name: 'Foundation', price: 2500 },
  { id: '3', name: 'Face Wash', price: 900 },
];

// Local dummy customer data instead of API fetch
const dummyCustomers = [
  { id: 'c1', name: 'Alice', phone: '1234567890' },
  { id: 'c2', name: 'Bob', phone: '0987654321' },
  { id: 'c3', name: 'Charlie', phone: '1122334455' },
];

// Dashboard page route - same root layout wraps all pages
export default function DashboardPage() {
  // State for list of products from local dummy data
  const [products, setProducts] = useState(dummyProducts);
  // State for list of customers from local dummy data
  const [customers, setCustomers] = useState(dummyCustomers);
  // State for new product name input value
  const [name, setName] = useState('');
  // State for new product price input value
  const [price, setPrice] = useState('');
  // State for validation error when saving a product
  const [saveError, setSaveError] = useState('');
  // State for success message after saving a product
  const [saved, setSaved] = useState(false);

  // Compute total number of products from local data
  const totalProducts = products.length;
  // Compute total number of customers from local data
  const totalCustomers = customers.length;
  // Compute total sales by summing product prices
  const totalSales = products.reduce((sum, p) => sum + (Number(p.price) || 0), 0);

  // Handle name input change
  const handleNameChange = (e) => {
    // Save typed name value
    setName(e.target.value);
    // Clear previous validation error
    setSaveError('');
  };

  // Handle price input change
  const handlePriceChange = (e) => {
    // Save typed price value
    setPrice(e.target.value);
    // Clear previous validation error
    setSaveError('');
  };

  // Handle add product form submission
  const handleSubmit = (e) => {
    // Prevent default form reload
    e.preventDefault();
    // Reset validation error before checking
    setSaveError('');

    // Validate that name is not empty
    if (!name || name.trim() === '') {
      // Show error if name is empty
      setSaveError('Name is required');
      return;
    }

    // Validate that price is not empty
    if (!price || price.trim() === '') {
      // Show error if price is empty
      setSaveError('Price is required');
      return;
    }

    // Add new product to local products list
    const newProduct = { id: String(Date.now()), name, price: Number(price) };
    setProducts([...products, newProduct]);
    // Mark product as saved
    setSaved(true);
    // Clear form fields after saving
    setName('');
    setPrice('');
  };

  // Render the dashboard page
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Page title */}
      <h1>Dashboard</h1>

      {/* Dashboard stats cards row */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        {/* Total products card */}
        <div style={{ border: '1px solid #ddd', padding: '20px', flex: 1 }}>
          <h3>Total Products</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{totalProducts}</p>
        </div>
        {/* Total customers card */}
        <div style={{ border: '1px solid #ddd', padding: '20px', flex: 1 }}>
          <h3>Total Customers</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{totalCustomers}</p>
        </div>
        {/* Total sales card */}
        <div style={{ border: '1px solid #ddd', padding: '20px', flex: 1 }}>
          <h3>Total Sales</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>${totalSales}</p>
        </div>
      </div>

      {/* Product list section from local data */}
      <section style={{ marginBottom: '30px' }}>
        <h2>Products</h2>
        {/* Map over products and render a row for each */}
        {products.map((product) => (
          <div key={product.id} style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
            <strong>{product.name}</strong> - ${product.price}
          </div>
        ))}
      </section>

      {/* Add product form section */}
      <section>
        <h2>Add Product</h2>

        {/* Validation error message shown when name or price is empty */}
        {saveError && (
          <div style={{ color: 'red', marginBottom: '10px' }}>Error: {saveError}</div>
        )}

        {/* Success message shown after product is saved */}
        {saved && <div style={{ color: 'green', marginBottom: '10px' }}>Product added successfully</div>}

        {/* Form to add a new product */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {/* Name input field */}
          <input
            type="text"
            placeholder="Product name"
            value={name}
            onChange={handleNameChange}
            style={{ padding: '8px', flex: 1 }}
          />
          {/* Price input field */}
          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={handlePriceChange}
            style={{ padding: '8px', width: '120px' }}
          />
          {/* Submit button to save product */}
          <button type="submit" style={{ padding: '8px 16px' }}>Add Product</button>
        </form>
      </section>
    </div>
  );
}
