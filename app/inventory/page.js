'use client';

// Import React hooks for state and effects
import { useState, useEffect } from 'react';

// Main component for Inventory/Cart system
export default function InventoryPage() {
  // Array to store list of products from API
  const [products, setProducts] = useState([]);
  
  // Array to store cart items (objects with product details and quantity)
  const [cart, setCart] = useState([]);
  
  // Boolean to track loading state
  const [loading, setLoading] = useState(true);
  
  // String to store any error messages
  const [error, setError] = useState('');

  // Function to fetch MongoDB products from the products API using async/await
  const fetchProducts = async () => {
    // Start the fetch inside a try block so failures can be shown on the page
    try {
      // Fetch saved products from the MongoDB-backed API route
      const response = await fetch('/api/products');
      
      // Check if response is ok
      if (!response.ok) throw new Error('Failed to fetch products');
      
      // Parse JSON response to JavaScript array
      const data = await response.json();
      // Guard against non-array API responses before storing products
      const list = Array.isArray(data) ? data : [];
      // Normalise saved products so title and image fields always exist
      const normalised = list.map((product) => ({
        // Keep every MongoDB field returned by the products API
        ...product,
        // Use title or fall back to name for the inventory card heading
        title: product.title || product.name || '',
        // Use the single image field or fall back to the front image URL
        image: product.image || product.frontImage || '',
      // Close the normalised inventory product object
      }));
      // Update products state with MongoDB products
      setProducts(normalised);
    } catch (err) {
      // Set error message if fetch fails
      setError(err.message);
    } finally {
      // Stop loading indicator
      setLoading(false);
    }
  };

  // Load cart from localStorage on component mount
  useEffect(() => {
    // Get cart data from localStorage
    const savedCart = localStorage.getItem('cart');
    
    // Parse JSON string to array if data exists
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        // Clear invalid cart data
        localStorage.removeItem('cart');
      }
    }
    
    // Fetch products from API
    fetchProducts();
  }, []);

  // Save cart to localStorage whenever cart changes
  useEffect(() => {
    // Convert cart array to JSON string and save
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Function to add product to cart
  const addToCart = (product) => {
    // Create new cart array with updated items
    setCart(prevCart => {
      // Find if product already exists in cart
      const existingItem = prevCart.find(item => item.id === product.id);
      
      // If product exists, increase quantity
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      // Otherwise add new product with quantity 1
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // Function to remove product from cart
  const removeFromCart = (productId) => {
    // Filter out the product with matching id
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  // Function to calculate cart total price
  const getCartTotal = () => {
    // Use reduce to sum up price * quantity for each item
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  // Show loading message while fetching
  if (loading) return <div>Loading products...</div>;
  
  // Show error message if fetch failed
  if (error) return <div>Error: {error}</div>;

  // Render the page
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      {/* Page title */}
      <h1>Inventory & Cart System</h1>
      
      {/* Products section */}
      <section style={{ marginBottom: '40px' }}>
        {/* Products section heading */}
        <h2>Products</h2>
        {/* Show the empty message when MongoDB has no saved products */}
        {products.length === 0 && (
          <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>No products found, please add new product</p>
        )}
        
        {/* Grid container for product cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {/* Loop through products array to show each product */}
          {products.map(product => (
            // Product card div
            <div key={product.id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
              {/* Product image */}
              <img 
                src={product.image} 
                alt={product.title} 
                style={{ width: '100%', height: '150px', objectFit: 'contain' }}
              />
              
              {/* Product name */}
              <h3 style={{ fontSize: '16px', margin: '10px 0' }}>{product.title}</h3>
              
              {/* Product price */}
              <p style={{ color: 'green', fontWeight: 'bold', fontSize: '18px' }}>
                ${product.price}
              </p>
              
              {/* Add to cart button with click event */}
              <button
                onClick={() => addToCart(product)}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </section>
      
      {/* Cart section */}
      <section>
        <h2>Shopping Cart ({cart.length} items)</h2>
        
        {/* Show empty cart message or cart items */}
        {cart.length === 0 ? (
          <p>Your cart is empty</p>
        ) : (
          <>
            {/* Cart items list */}
            <div style={{ marginBottom: '20px' }}>
              {/* Loop through cart items */}
              {cart.map(item => (
                // Cart item row
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px',
                    borderBottom: '1px solid #eee'
                  }}
                >
                  {/* Item details */}
                  <div style={{ flex: 1 }}>
                    <strong>{item.title}</strong>
                    <br />
                    <small>
                      ${item.price} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
                    </small>
                  </div>
                  
                  {/* Remove button */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            
            {/* Cart total */}
            <div style={{ fontSize: '20px', fontWeight: 'bold', textAlign: 'right' }}>
              Total: ${getCartTotal().toFixed(2)}
            </div>
          </>
        )}
      </section>
    </div>
  );
}