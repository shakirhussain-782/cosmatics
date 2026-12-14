'use client';

// Import React hooks for state management and loading products on mount
import { useEffect, useState } from 'react';

// Main customer shop page component showing only the MongoDB product list
export default function ShopPage() {
  // State: array to store products loaded from MongoDB
  const [products, setProducts] = useState([]);
  // State: array to store cart items with product details and quantity
  const [cart, setCart] = useState([]);
  // State: boolean to track loading while products are fetched from MongoDB
  const [loading, setLoading] = useState(true);
  // State: string to store any error returned while loading products from MongoDB
  const [loadError, setLoadError] = useState('');

  // Load saved products from MongoDB through the products API on page mount
  useEffect(() => {
    // Define the async loader that reads products for the cosmatics2 database
    const loadProducts = async () => {
      // Start loading before the products request begins
      setLoading(true);
      // Clear any previous loading error before fetching again
      setLoadError('');
      // Start the fetch inside a try block so failures can be shown on the page
      try {
        // Request products from the MongoDB-backed API route
        const response = await fetch('/api/products');
        // Stop with a clear message when the API does not return products
        if (!response.ok) {
          // Throw an error that the catch block below will display
          throw new Error('Failed to load products from MongoDB');
        }

        // Read the saved products from the JSON API response
        const data = await response.json();
        // Guard against non-array API responses before storing products
        const list = Array.isArray(data) ? data : [];
        // Normalise saved products so title and image fields always exist
        const normalised = list.map((product) => ({
          // Keep every MongoDB field returned by the products API
          ...product,
          // Use the plain id or MongoDB _id as the card key and cart identifier
          id: product.id || product._id,
          // Use title or fall back to name when rendering the product title
          title: product.title || product.name || '',
          // Use the single image field or fall back to the front image URL
          image: product.image || product.frontImage || '',
          // Use the saved description or an empty string when none was entered
          description: product.description || '',
        // Close the normalised shop product object mapping
        }));
        // Store the MongoDB products so customers see the current list
        setProducts(normalised);
      // Handle any failure while loading products from MongoDB
      } catch (err) {
        // Keep the shop empty when MongoDB loading fails
        setProducts([]);
        // Show the loading failure message above the empty shop list
        setLoadError(err.message);
      // Finish loading after success or failure of the products request
      } finally {
        // Stop the loading indicator after the request finishes
        setLoading(false);
      // Close the finally block for the products request
      }
    // Close the async products loader function
    };

    // Start loading products as soon as the shop page mounts
    loadProducts();
  // Run the loader only once when the shop page first mounts
  }, []);

  // Function to add a product to the customer cart
  const addToCart = (product) => {
    // Update cart state using the previous cart value
    setCart((prevCart) => {
      // Check if the product is already in the cart
      const existingItem = prevCart.find((item) => item.id === product.id);
      // Increase the quantity when the product is already in the cart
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

  // Function to buy a product immediately by adding it and showing the cart
  const buyNow = (product) => {
    // Add the selected product to the customer cart
    addToCart(product);
    // Scroll down to the cart so the customer can complete the purchase
    document.getElementById('shop-cart')?.scrollIntoView({ behavior: 'smooth' });
  // Close the buy now function
  };

  // Function to remove an item from the customer cart
  const removeFromCart = (productId) => {
    // Filter out the cart item with the matching id
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  // Close the remove from cart function
  };

  // Function to calculate the total number of items in the cart
  const getTotalItems = () => {
    // Sum up the quantity of every cart item
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  // Close the total items function
  };

  // Function to calculate the total price of the cart
  const getTotalPrice = () => {
    // Sum up price multiplied by quantity for every cart item
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // Close the total price function
  };

  // Function to place the customer order from the cart
  const handleBuyNow = () => {
    // Stop when the cart is empty and nothing can be bought
    if (cart.length === 0) {
      // Tell the customer the cart is empty
      alert('Cart is empty!');
      // Exit the buy handler after showing the empty cart message
      return;
    }
    // Show a simple order confirmation with the cart totals
    alert(`Order placed successfully!\nItems: ${getTotalItems()}\nTotal: $${getTotalPrice().toFixed(2)}`);
    // Clear the cart after the order is placed
    setCart([]);
  // Close the buy now checkout function
  };

  // Render the customer shop page with only the product list and cart
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Shop page title for customers */}
      <h1>Shop</h1>

      {/* Loading error message shown when MongoDB products cannot be loaded */}
      {loadError && (
        <div style={{ color: 'red', marginBottom: '10px' }}>Error: {loadError}</div>
      )}

      {/* Loading message shown while MongoDB products are being fetched */}
      {loading && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>Loading products...</p>
      )}

      {/* Empty message shown when MongoDB has no products for customers */}
      {!loading && products.length === 0 && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>No products found</p>
      )}

      {/* Product grid showing only saved MongoDB products */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        {/* Map through MongoDB products and render one customer card for each */}
        {products.map((product) => (
          // Customer product card container for one saved product
          <div key={product.id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
            {/* Saved product image when the admin entered an image URL */}
            {product.image ? (
              // Product image shown at the top of the customer card
              <img src={product.image} alt={product.title} style={{ width: '100%', height: '180px', objectFit: 'contain', marginBottom: '10px' }} />
            ) : (
              // Placeholder box shown when a saved product has no image URL
              <div style={{ width: '100%', height: '180px', backgroundColor: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', marginBottom: '10px' }}>No image</div>
            )}
            {/* Product title saved in MongoDB */}
            <h3 style={{ fontSize: '16px', margin: '10px 0', minHeight: '40px' }}>{product.title}</h3>
            {/* Original price shown as crossed out when a discount exists */}
            {product.oldPrice && product.oldPrice > product.price && (
              <p style={{ fontSize: '13px', color: '#999', textDecoration: 'line-through', margin: '2px 0' }}>Rs.{product.oldPrice}</p>
            )}
            {/* Product price saved in MongoDB */}
            <p style={{ color: 'green', fontWeight: 'bold', fontSize: '18px', margin: '10px 0' }}>${product.price}</p>
            {/* Product category saved in MongoDB */}
            {product.category && (
              <p style={{ fontSize: '13px', color: '#888', margin: '0 0 10px' }}>{product.category}</p>
            )}
            {/* Product description saved in MongoDB */}
            <p style={{ fontSize: '14px', color: '#555', margin: '10px 0', minHeight: '60px' }}>{product.description}</p>
            {/* Buy and add to cart actions for the customer */}
            <div style={{ display: 'flex', gap: '10px' }}>
              {/* Add to cart button that adds this product to the cart */}
              <button type="button" onClick={() => addToCart(product)} style={{ flex: 1, padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '15px' }}>Add to Cart</button>
              {/* Buy now button that adds this product and shows the cart */}
              <button type="button" onClick={() => buyNow(product)} style={{ flex: 1, padding: '10px', backgroundColor: '#e91e63', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '15px' }}>Buy Now</button>
            {/* Close the product action buttons row */}
            </div>
          {/* Close the customer product card */}
          </div>
        // Close the mapped MongoDB product cards
        ))}
      {/* Close the customer product grid */}
      </div>

      {/* Customer cart section shown below the product list */}
      <section id="shop-cart" style={{ borderTop: '2px solid #eee', paddingTop: '20px' }}>
        {/* Cart heading with the total number of items */}
        <h2>Cart ({getTotalItems()} items)</h2>

        {/* Empty cart message or the list of cart items */}
        {cart.length === 0 ? (
          // Empty cart message shown before any product is added
          <p style={{ color: '#666' }}>Cart is empty</p>
        ) : (
          // Cart items list shown after products are added
          <div style={{ marginBottom: '20px' }}>
            {/* Map through cart items and render one row for each */}
            {cart.map((item) => (
              // Cart item row with title, quantity, line total, and remove action
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #eee' }}>
                {/* Cart item title and price calculation */}
                <div style={{ flex: 1 }}>
                  {/* Cart item product title */}
                  <strong>{item.title}</strong>
                  {/* Line break before the cart item price calculation */}
                  <br />
                  {/* Cart item price multiplied by quantity */}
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

        {/* Cart totals shown to the customer */}
        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
          {/* Total number of items currently in the cart */}
          <p>Total Items: {getTotalItems()}</p>
          {/* Total price of everything currently in the cart */}
          <p>Total Price: ${getTotalPrice().toFixed(2)}</p>
        {/* Close the cart totals container */}
        </div>

        {/* Buy now checkout button for the whole cart */}
        <button type="button" onClick={handleBuyNow} disabled={cart.length === 0} style={{ marginTop: '15px', padding: '12px 24px', backgroundColor: cart.length === 0 ? '#ccc' : '#e91e63', color: 'white', border: 'none', borderRadius: '4px', cursor: cart.length === 0 ? 'not-allowed' : 'pointer', fontSize: '16px' }}>Buy Now</button>
      {/* Close the customer cart section */}
      </section>
    {/* Close the shop page container */}
    </div>
  // Close the shop page return statement
  );
// Close the shop page component
}
