'use client';

// Import React hooks for state management and loading products on mount
import { useEffect, useRef, useState } from 'react';
import BuyNowButton from '../components/BuyNowButton';
import CheckoutModal from '../components/CheckoutModal';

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
  // State: whether the checkout popup for the whole cart is open
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  // Guard so products and cart load only once per mount
  const loadedRef = useRef(false);

  // Load saved products from MongoDB through the products API on page mount
  useEffect(() => {
    // Load products and the saved cart only once, even if effects re-run
    if (loadedRef.current) {
      return;
    }
    loadedRef.current = true;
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

    // Define the async loader that restores the shared cart saved by the shop, home, and dashboard pages
    const loadCart = async () => {
      // Start restoring the cart inside a try block so bad saved data only starts an empty cart
      try {
        // Read the shared cart saved in this browser under the cosmatics_cart key
        const savedCart = localStorage.getItem('cosmatics_cart');
        // Parse the saved cart only when something was actually saved before
        const parsedCart = savedCart ? JSON.parse(savedCart) : [];
        // Restore the saved items so the cart survives page changes and reloads
        setCart(Array.isArray(parsedCart) ? parsedCart : []);
      // Start with an empty cart when saved cart data cannot be read
      } catch {
        // Keep the cart empty when saved cart data is broken
        setCart([]);
      // Close the catch block for restoring the shared cart
      }
    // Close the async shared cart loader function
    };

    // Start loading products as soon as the shop page mounts
    loadProducts();
    // Start restoring the shared cart as soon as the shop page mounts
    loadCart();
  // Run the loader only once when the shop page first mounts
  }, []);

  // Save the shared cart whenever it changes so add to cart survives reloads
  useEffect(() => {
    // Start saving inside a try block so storage failures never break shopping
    try {
      // Write the current cart into the shared cosmatics_cart browser key
      localStorage.setItem('cosmatics_cart', JSON.stringify(cart));
    // Ignore storage failures and keep shopping with the in-memory cart only
    } catch {
      // Keep the in-memory cart working even when storage is unavailable
    // Close the catch block for saving the shared cart
    }
  // Re-save the shared cart after every cart change
  }, [cart]);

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
    // Scroll down to the order screen right after adding so the customer sees the cart
    document.getElementById('shop-cart')?.scrollIntoView({ behavior: 'smooth' });
  // Close the add to cart function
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {/* Map through MongoDB products and render one customer card for each */}
        {products.map((product) => (
          // Customer product card container for one saved product
          <div key={product.id} className="bg-white hover:shadow-lg transition-shadow h-full" style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', display: 'flex', flexDirection: 'column' }}>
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
            <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
              {/* Add to cart button that adds this product to the cart */}
              <button type="button" onClick={() => addToCart(product)} style={{ flex: 1, padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '15px' }}>Add to Cart</button>
              {/* Buy now button that opens the checkout popup for this product */}
              <BuyNowButton product={product} onOrderDone={() => setCart([])} className="flex-1 px-2 py-2.5 bg-pink-600 text-white rounded font-medium hover:bg-pink-700 transition-colors text-[15px]" />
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
        <button type="button" onClick={() => setCheckoutOpen(true)} disabled={cart.length === 0} style={{ marginTop: '15px', padding: '12px 24px', backgroundColor: cart.length === 0 ? '#ccc' : '#e91e63', color: 'white', border: 'none', borderRadius: '4px', cursor: cart.length === 0 ? 'not-allowed' : 'pointer', fontSize: '16px' }}>Buy Now</button>
      {/* Close the customer cart section */}
      </section>

      {/* Checkout popup for the whole cart; receipt, print and download happen inside it */}
      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        onClose={() => setCheckoutOpen(false)}
        onDone={() => { setCart([]); setCheckoutOpen(false); }}
      />
    {/* Close the shop page container */}
    </div>
  // Close the shop page return statement
  );
// Close the shop page component
}
