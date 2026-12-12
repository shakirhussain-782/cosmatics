'use client';

// Import React hooks for state management and loading products on mount
import { useEffect, useState } from 'react';

// Start with no products so only MongoDB-saved products are ever shown
const initialProducts = [];

// Start with no customers so no default customers are ever shown
const initialCustomers = [];

// Dashboard page route - same root layout wraps all pages
export default function DashboardPage() {
  // State for list of products loaded from MongoDB
  const [products, setProducts] = useState(initialProducts);
  // State for list of customers starting from an empty list
  const [customers, setCustomers] = useState(initialCustomers);
  // State for new product name input value
  const [name, setName] = useState('');
  // State for new product price input value
  const [price, setPrice] = useState('');
  // State for new product front image URL input value
  const [frontImage, setFrontImage] = useState('');
  // State for new product back image URL input value
  const [backImage, setBackImage] = useState('');
  // State for new product description input value
  const [description, setDescription] = useState('');
  // State for validation error when saving a product
  const [saveError, setSaveError] = useState('');
  // State for success message after saving a product
  const [saved, setSaved] = useState(false);
  // State to track saving while the admin product is posted to MongoDB
  const [isSaving, setIsSaving] = useState(false);

  // Load saved products from MongoDB through the products API on page mount
  useEffect(() => {
    // Define the async loader that reads products for the cosmatics2 database
    const loadProducts = async () => {
      // Start the fetch inside a try block so failures keep the list empty
      try {
        // Request products from the MongoDB-backed API route
        const response = await fetch('/api/products');
        // Stop loading products when the API does not return a successful response
        if (!response.ok) {
          // Exit the loader and keep the empty product list
          return;
        }

        // Read the saved products from the JSON API response
        const data = await response.json();
        // Store the MongoDB products so the dashboard survives a page refresh
        setProducts(Array.isArray(data) ? data : []);
      // Handle any failure while loading products from MongoDB
      } catch {
        // Keep the empty product list when MongoDB cannot be reached
        setProducts([]);
      // Close the catch block for the dashboard products request
      }
    // Close the async dashboard products loader function
    };

    // Start loading products as soon as the dashboard page mounts
    loadProducts();
  // Run the loader only once when the dashboard page first mounts
  }, []);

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

  // Handle front image URL input change
  const handleFrontImageChange = (e) => {
    // Save typed front image URL value
    setFrontImage(e.target.value);
    // Clear previous validation error
    setSaveError('');
  };

  // Handle back image URL input change
  const handleBackImageChange = (e) => {
    // Save typed back image URL value
    setBackImage(e.target.value);
    // Clear previous validation error
    setSaveError('');
  };

  // Handle description input change
  const handleDescriptionChange = (e) => {
    // Save typed description value
    setDescription(e.target.value);
    // Clear previous validation error
    setSaveError('');
  };

  // Handle add product form submission by saving the product to MongoDB
  const handleSubmit = async (e) => {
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

    // Start saving the entered product to MongoDB
    setIsSaving(true);
    // Start the save request inside a try block so failures show on the page
    try {
      // Send the entered product fields to the MongoDB-backed API route
      const response = await fetch('/api/products', {
        // Send the product data as a POST request
        method: 'POST',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send every entered admin field as a JSON string to the API route
        body: JSON.stringify({ title: name, name, price: Number(price), frontImage, backImage, description }),
      // Close the fetch options passed to the products API
      });

      // Read the parsed API response body before checking its status
      const savedProduct = await response.json().catch(() => ({}));

      // Stop without adding a row when MongoDB did not save the product
      if (!response.ok) {
        // Show the API validation or database error in the form
        setSaveError(savedProduct.error || 'Failed to save product to MongoDB');
        // Exit the submit handler after showing the save error
        return;
      }

      // Add the MongoDB-saved product to the top of the dashboard list
      setProducts((prevProducts) => [{ ...savedProduct, id: savedProduct.id || savedProduct._id }, ...prevProducts]);
      // Mark product as saved
      setSaved(true);
      // Clear form fields after saving
      setName('');
      setPrice('');
      // Clear the front image field after saving to MongoDB
      setFrontImage('');
      // Clear the back image field after saving to MongoDB
      setBackImage('');
      // Clear the description field after saving to MongoDB
      setDescription('');
    // Handle network failures while saving the product to MongoDB
    } catch (err) {
      // Show the save failure message in the add product form
      setSaveError(err.message || 'Failed to save product to MongoDB');
    // Finish the saving state after success or failure
    } finally {
      // Stop the saving indicator after the request finishes
      setIsSaving(false);
    // Close the finally block for the dashboard save request
    }
  // Close the dashboard add product submit handler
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

      {/* Product list section from MongoDB */}
      <section style={{ marginBottom: '30px' }}>
        <h2>Products</h2>
        {/* Show the empty message when MongoDB has no saved products */}
        {products.length === 0 && (
          <p style={{ padding: '10px', color: '#666' }}>No products found, please add new product</p>
        )}
        {/* Map over MongoDB products and render a row for each */}
        {products.map((product) => (
          <div key={product.id} style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
            {/* Show the saved title or fall back to the saved name */}
            <strong>{product.title || product.name}</strong> - ${product.price}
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

        {/* Admin form to add a new product to MongoDB */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '500px' }}>
          {/* Name input field */}
          <input type="text" placeholder="Product name" value={name} onChange={handleNameChange} style={{ padding: '8px' }} />
          {/* Price input field */}
          <input type="number" placeholder="Price" value={price} onChange={handlePriceChange} style={{ padding: '8px' }} />
          {/* Front image URL input field */}
          <input type="text" placeholder="Front image URL" value={frontImage} onChange={handleFrontImageChange} style={{ padding: '8px' }} />
          {/* Back image URL input field */}
          <input type="text" placeholder="Back image URL" value={backImage} onChange={handleBackImageChange} style={{ padding: '8px' }} />
          {/* Description input field */}
          <input type="text" placeholder="Description" value={description} onChange={handleDescriptionChange} style={{ padding: '8px' }} />
          {/* Submit button to save the admin product to MongoDB */}
          <button type="submit" disabled={isSaving} style={{ padding: '10px', backgroundColor: isSaving ? '#999' : '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer' }}>{isSaving ? 'Saving...' : 'Add Product'}</button>
        </form>
      </section>
    </div>
  );
}
