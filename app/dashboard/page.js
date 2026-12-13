'use client';

// Import React hooks for state management and loading data on mount
import { useEffect, useState } from 'react';

// Import the logout button that clears the session and returns to signin
import LogoutButton from '../components/LogoutButton';

// Client dashboard page showing only customer actions (no admin forms)
export default function DashboardPage() {
  // State: array of products loaded from MongoDB for the customer
  const [products, setProducts] = useState([]);
  // State: array of items the customer added to the cart
  const [cart, setCart] = useState([]);
  // State: array of orders saved on this device for my orders
  const [orders, setOrders] = useState([]);
  // State: signed-in user name shown in the welcome header
  const [userName, setUserName] = useState('');
  // State: string for the customer product search box
  const [searchTerm, setSearchTerm] = useState('');
  // State: boolean to track loading while products are fetched
  const [loading, setLoading] = useState(true);
  // State: string to store any error while loading products
  const [loadError, setLoadError] = useState('');
  // State: boolean to show or hide the customer cart section
  const [showCart, setShowCart] = useState(false);
  // State: boolean to show or hide the customer orders section
  const [showOrders, setShowOrders] = useState(false);

  // Load products, the signed-in user, and saved orders on page mount
  useEffect(() => {
    // Define the async loader that reads MongoDB products for the customer
    const loadProducts = async () => {
      // Start loading before the products request begins
      setLoading(true);
      // Clear any previous loading error before fetching again
      setLoadError('');
      // Start the fetch inside a try block so failures show on the page
      try {
        // Request products from the MongoDB-backed API route
        const response = await fetch('/api/products');
        // Stop with a clear message when the API does not return products
        if (!response.ok) {
          // Throw an error that the catch block below will display
          throw new Error('Failed to load products');
        }
        // Read the saved products from the JSON API response
        const data = await response.json();
        // Guard against non-array API responses before storing products
        const list = Array.isArray(data) ? data : [];
        // Normalise saved products so title and image fields always exist
        const normalised = list.map((product) => ({
          // Keep every MongoDB field returned by the products API
          ...product,
          // Use the plain id or MongoDB _id as the card key and cart id
          id: product.id || product._id,
          // Use title or fall back to name when rendering the card name
          title: product.title || product.name || '',
          // Use the single image field or fall back to the front image link
          image: product.image || product.frontImage || '',
          // Keep the saved category so customers can see it on the card
          category: product.category || '',
        // Close the normalised client product object mapping
        }));
        // Store the MongoDB products for the customer product list
        setProducts(normalised);
      // Handle any failure while loading products from MongoDB
      } catch (err) {
        // Keep the client list empty when product loading fails
        setProducts([]);
        // Show the loading failure message above the empty list
        setLoadError(err.message);
      // Finish loading after success or failure of the products request
      } finally {
        // Stop the loading indicator after the request finishes
        setLoading(false);
      // Close the finally block for the products request
      }
    // Close the async products loader function
    };

    // Define the async loader that reads the signed-in user name
    const loadUser = async () => {
      // Start the user request inside a try block so failures stay silent
      try {
        // Request the signed-in user from the auth API with the session cookie
        const response = await fetch('/api/auth/me');
        // Stop loading the name when the session is not signed in
        if (!response.ok) {
          // Exit the user loader without setting a name
          return;
        }
        // Read the signed-in user details from the JSON response
        const data = await response.json();
        // Store the user name for the welcome header
        setUserName(data.user?.name || '');
      // Ignore user loading failures and keep the welcome header unnamed
      } catch {
        // Keep the empty user name when the user request fails
        setUserName('');
      // Close the catch block for the user request
      }
    // Close the async user loader function
    };

    // Load orders previously placed by this customer on this device
    const loadOrders = () => {
      // Start reading local orders inside a try block for corrupt data
      try {
        // Read the saved orders JSON from browser local storage
        const savedOrders = localStorage.getItem('cosmatics_orders');
        // Store the saved orders when they exist on this device
        setOrders(savedOrders ? JSON.parse(savedOrders) : []);
      // Fall back to no orders when local storage data is unreadable
      } catch {
        // Keep the orders list empty when saved orders cannot be read
        setOrders([]);
      // Close the catch block for reading local orders
      }
    // Close the local orders loader function
    };

    // Start loading MongoDB products as soon as the dashboard mounts
    loadProducts();
    // Start loading the signed-in user name as soon as the page mounts
    loadUser();
    // Start loading saved local orders as soon as the page mounts
    loadOrders();
  // Run the loaders only once when the client dashboard first mounts
  }, []);

  // Function to add a product to the customer cart
  const addToCart = (product) => {
    // Update cart state using the previous cart value
    setCart((prevCart) => {
      // Check if the product is already in the cart
      const existingItem = prevCart.find((item) => item.id === product.id);
      // Increase quantity when the product is already in the cart
      if (existingItem) {
        // Return the cart with the matched item quantity increased by one
        return prevCart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      // Add the new product to the cart with quantity one
      return [...prevCart, { ...product, quantity: 1 }];
    // Close the cart updater function
    });
  // Close the add to cart function
  };

  // Function to remove an item from the customer cart
  const removeFromCart = (productId) => {
    // Filter out the cart item with the matching product id
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  // Close the remove from cart function
  };

  // Function to calculate the total number of items in the cart
  const getTotalItems = () => {
    // Sum up the quantity of every item in the cart
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  // Close the total items function
  };

  // Function to calculate the total price of the customer cart
  const getTotalPrice = () => {
    // Sum up price multiplied by quantity for every cart item
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // Close the total price function
  };

  // Function to place a cart order and save it under my orders
  const placeOrder = () => {
    // Stop when the cart is empty and nothing can be ordered
    if (cart.length === 0) {
      // Exit the place order handler for an empty cart
      return;
    }
    // Snapshot the cart items into a new order for the customer
    const order = {
      // Give the order a unique timestamp based id on this device
      id: Date.now().toString(),
      // Copy the item titles, prices, and quantities into the order
      items: cart.map((item) => ({ title: item.title, price: item.price, quantity: item.quantity })),
      // Store the order total price for the my orders list
      total: getTotalPrice(),
      // Store the readable order date for the my orders list
      date: new Date().toLocaleString(),
    // Close the new order object
    };
    // Build the updated orders list with the new order on top
    const updatedOrders = [order, ...orders];
    // Store the updated orders for the my orders section
    setOrders(updatedOrders);
    // Save the updated orders to browser local storage on this device
    localStorage.setItem('cosmatics_orders', JSON.stringify(updatedOrders));
    // Clear the cart after the order is placed
    setCart([]);
    // Hide the cart section after placing the order
    setShowCart(false);
    // Show the my orders section so the customer sees the new order
    setShowOrders(true);
  // Close the place order function
  };

  // Filter products by the search text against name and category
  const filteredProducts = products.filter((product) => {
    // Normalize the search text once for case-insensitive matching
    const query = searchTerm.trim().toLowerCase();
    // Match every product when the search box is empty
    if (!query) {
      // Keep the product when no search text was entered
      return true;
    }
    // Match the search text against the saved heading
    return (product.title || '').toLowerCase().includes(query) || (product.category || '').toLowerCase().includes(query);
  // Close the filtered products callback
  });

  // Render the client dashboard with welcome, search, products, and cart
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header row with welcome text and customer action buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        {/* Welcome heading block for the signed-in customer */}
        <div>
          {/* Main welcome heading shown to every signed-in customer */}
          <h1 style={{ color: '#e91e63', margin: '0 0 6px' }}>Welcome to Cosmatics</h1>
          {/* Signed-in user name shown under the welcome heading */}
          {userName && <p style={{ margin: 0, color: '#555' }}>{userName}</p>}
        {/* Close the welcome heading block */}
        </div>
        {/* Customer action buttons for cart, orders, and logout */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {/* Cart button showing the current number of cart items */}
          <button type="button" onClick={() => { setShowCart((prev) => !prev); setShowOrders(false); }} style={{ padding: '10px 16px', backgroundColor: '#e91e63', color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontSize: '14px' }}>Cart ({getTotalItems()})</button>
          {/* My orders button showing orders placed on this device */}
          <button type="button" onClick={() => { setShowOrders((prev) => !prev); setShowCart(false); }} style={{ padding: '10px 16px', backgroundColor: 'white', color: '#e91e63', border: '1px solid #e91e63', borderRadius: '20px', cursor: 'pointer', fontSize: '14px' }}>My Orders</button>
          {/* Logout button that clears the session and returns to signin */}
          <LogoutButton />
        {/* Close the customer action buttons row */}
        </div>
      {/* Close the dashboard header row */}
      </div>

      {/* Search input for filtering MongoDB products by name */}
      <input type="text" placeholder="Search products" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '12px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '8px', marginBottom: '20px', boxSizing: 'border-box' }} />

      {/* Loading error message shown when products cannot be loaded */}
      {loadError && (
        <div style={{ color: 'red', marginBottom: '10px' }}>Error: {loadError}</div>
      )}

      {/* Loading message shown while MongoDB products are being fetched */}
      {loading && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>Loading products...</p>
      )}

      {/* Empty message shown when MongoDB has no products for customers */}
      {!loading && products.length === 0 && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>No products available right now</p>
      )}

      {/* Search miss message shown when products exist but none match */}
      {!loading && products.length > 0 && filteredProducts.length === 0 && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>No products match your search</p>
      )}

      {/* Customer product grid loaded from MongoDB cosmatics2 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        {/* Map through filtered MongoDB products and render one card each */}
        {filteredProducts.map((product) => (
          // Customer product card with image, name, price, and cart action
          <div key={product.id} style={{ border: '1px solid #ffe0ec', padding: '15px', borderRadius: '12px', backgroundColor: 'white' }}>
            {/* Saved product image when an image URL exists in MongoDB */}
            {product.image ? (
              // Product image shown at the top of the customer card
              <img src={product.image} alt={product.title} style={{ width: '100%', height: '180px', objectFit: 'contain', marginBottom: '10px' }} />
            ) : (
              // Placeholder box shown when a saved product has no image
              <div style={{ width: '100%', height: '180px', backgroundColor: '#fff0f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', marginBottom: '10px' }}>No image</div>
            )}
            {/* Saved heading shown in MongoDB */}
            <h3 style={{ fontSize: '16px', margin: '8px 0', minHeight: '40px' }}>{product.title}</h3>
            {/* Product price saved in MongoDB */}
            <p style={{ color: '#e91e63', fontWeight: 'bold', fontSize: '17px', margin: '6px 0' }}>${product.price}</p>
            {/* Product category shown when the saved product has one */}
            {product.category && <p style={{ fontSize: '13px', color: '#888', margin: '0 0 10px' }}>{product.category}</p>}
            {/* Add to cart button that adds this product to the cart */}
            <button type="button" onClick={() => addToCart(product)} style={{ width: '100%', padding: '10px', backgroundColor: '#e91e63', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' }}>Add to Cart</button>
          {/* Close the customer product card */}
          </div>
        // Close the mapped customer product cards
        ))}
      {/* Close the customer product grid */}
      </div>

      {/* Cart section shown after the customer opens the cart button */}
      {showCart && (
        <section style={{ borderTop: '2px solid #ffe0ec', paddingTop: '20px', marginBottom: '30px' }}>
          {/* Cart heading with the total number of items */}
          <h2 style={{ color: '#e91e63' }}>Cart ({getTotalItems()} items)</h2>
          {/* Empty cart message shown before anything is added */}
          {cart.length === 0 ? (
            // Empty cart message for customers with no cart items yet
            <p style={{ color: '#666' }}>Cart is empty</p>
          ) : (
            // Cart items list shown after products are added to the cart
            <div style={{ marginBottom: '16px' }}>
              {/* Map through cart items and render one row for each */}
              {cart.map((item) => (
                // Cart item row with title, calculation, and remove action
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #eee' }}>
                  {/* Cart item title and price calculation details */}
                  <div style={{ flex: 1 }}>
                    {/* Cart item heading */}
                    <strong>{item.title}</strong>
                    {/* Line break before the cart item calculation */}
                    <br />
                    {/* Cart item price multiplied by its quantity */}
                    <small>${item.price} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</small>
                  {/* Close the cart item details container */}
                  </div>
                  {/* Remove button that deletes this item from the cart */}
                  <button type="button" onClick={() => removeFromCart(item.id)} style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Remove</button>
                {/* Close the cart item row */}
                </div>
              // Close the mapped cart item rows
              ))}
            {/* Close the cart items list container */}
            </div>
          )}
          {/* Cart totals shown before placing the order */}
          <div style={{ fontSize: '17px', fontWeight: 'bold', marginBottom: '12px' }}>
            {/* Total number of items currently in the cart */}
            <p>Total Items: {getTotalItems()}</p>
            {/* Total price of everything currently in the cart */}
            <p>Total Price: ${getTotalPrice().toFixed(2)}</p>
          {/* Close the cart totals container */}
          </div>
          {/* Place order button that saves the cart into my orders */}
          <button type="button" onClick={placeOrder} disabled={cart.length === 0} style={{ padding: '12px 24px', backgroundColor: cart.length === 0 ? '#ccc' : '#e91e63', color: 'white', border: 'none', borderRadius: '8px', cursor: cart.length === 0 ? 'not-allowed' : 'pointer', fontSize: '15px' }}>Place Order</button>
        {/* Close the customer cart section */}
        </section>
      )}

      {/* My orders section shown after the customer opens my orders */}
      {showOrders && (
        <section style={{ borderTop: '2px solid #ffe0ec', paddingTop: '20px' }}>
          {/* My orders heading for orders placed on this device */}
          <h2 style={{ color: '#e91e63' }}>My Orders</h2>
          {/* Empty orders message shown before any order is placed */}
          {orders.length === 0 ? (
            // Empty orders message for customers with no orders yet
            <p style={{ color: '#666' }}>No orders yet</p>
          ) : (
            // Orders list shown after the customer places an order
            <div>
              {/* Map through saved orders and render one block for each */}
              {orders.map((order) => (
                // Single order block with date, items, and total price
                <div key={order.id} style={{ border: '1px solid #ffe0ec', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
                  {/* Order date shown at the top of the order block */}
                  <p style={{ margin: '0 0 8px', color: '#666', fontSize: '13px' }}>{order.date}</p>
                  {/* Map through order items and render one line for each */}
                  {order.items.map((item, index) => (
                    // One purchased item line inside the order block
                    <p key={index} style={{ margin: '4px 0' }}>{item.title} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</p>
                  // Close the mapped order item lines
                  ))}
                  {/* Order total price shown at the bottom of the block */}
                  <p style={{ margin: '8px 0 0', fontWeight: 'bold' }}>Total: ${Number(order.total).toFixed(2)}</p>
                {/* Close the single order block */}
                </div>
              // Close the mapped order blocks
              ))}
            {/* Close the orders list container */}
            </div>
          )}
        {/* Close the my orders section */}
        </section>
      )}
    {/* Close the client dashboard container */}
    </div>
  // Close the client dashboard return statement
  );
// Close the client dashboard page component
}
