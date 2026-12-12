'use client';

// Import React hooks for state management and loading products on mount
import { useEffect, useState } from 'react';

// Reusable ProductCard component with flip effect - receives product data and addToCart function via props
function ProductCard({ product, onAddToCart }) {
  // State to track if card is flipped to back side
  const [isFlipped, setIsFlipped] = useState(false);

  // Toggle flip state when card is clicked
  const handleCardClick = () => {
    // Flip card to opposite side
    setIsFlipped(prev => !prev);
  };

  // Base card style with flip container properties
  const cardStyle = {
    perspective: '1000px',
    width: '100%',
    height: '420px',
    position: 'relative',
    cursor: 'pointer'
  };

  // Inner card wrapper that rotates on flip
  const innerStyle = {
    position: 'relative',
    width: '100%',
    height: '100%',
    transition: 'transform 0.6s',
    transformStyle: 'preserve-3d',
    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
  };

  // Common style for both front and back faces
  const faceStyle = {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '15px',
    textAlign: 'center',
    boxSizing: 'border-box',
    backgroundColor: 'white'
  };

  // Front face style
  const frontStyle = { ...faceStyle };

  // Back face style rotated 180deg initially so it shows correctly after flip
  const backStyle = { ...faceStyle, transform: 'rotateY(180deg)' };

  // Render front side of the card
  const renderFront = () => (
    <div style={frontStyle}>
      {/* Product front image */}
      <img
        src={product.frontImage}
        alt={product.title}
        style={{ width: '100%', height: '150px', objectFit: 'contain', marginBottom: '10px' }}
      />
      {/* Product title */}
      <h3 style={{ fontSize: '16px', margin: '10px 0', minHeight: '40px' }}>{product.title}</h3>
      {/* Product price */}
      <p style={{ color: 'green', fontWeight: 'bold', fontSize: '18px', margin: '10px 0' }}>
        ${product.price}
      </p>
      {/* Add to cart button - calls parent function via props */}
      <button
        onClick={(e) => {
          // Stop click from bubbling to card flip handler
          e.stopPropagation();
          // Add product to cart
          onAddToCart(product);
        }}
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: '#28a745',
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
  );

  // Render back side of the card
  const renderBack = () => (
    <div style={backStyle}>
      {/* Product back image */}
      <img
        src={product.backImage}
        alt={product.title + ' back'}
        style={{ width: '100%', height: '150px', objectFit: 'contain', marginBottom: '10px' }}
      />
      {/* Product title */}
      <h3 style={{ fontSize: '16px', margin: '10px 0', minHeight: '40px' }}>{product.title}</h3>
      {/* Product description */}
      <p style={{ fontSize: '14px', color: '#555', margin: '10px 0', minHeight: '60px' }}>{product.description}</p>
      {/* Back button - flips card back to front */}
      <button
        onClick={(e) => {
          // Stop click from bubbling to card flip handler
          e.stopPropagation();
          // Flip card back to front
          setIsFlipped(false);
        }}
        style={{
          marginTop: '10px',
          padding: '8px 16px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px'
        }}
      >
        Back
      </button>
    </div>
  );

  // Render the flip card container with hover flip on desktop
  return (
    <div style={cardStyle} onClick={handleCardClick} onMouseEnter={() => setIsFlipped(true)} onMouseLeave={() => setIsFlipped(false)}>
      {/* Inner rotating wrapper */}
      <div style={innerStyle}>
        {/* Front face */}
        {renderFront()}
        {/* Back face */}
        {renderBack()}
      </div>
    </div>
  );
}

// Main ProductCatalogue component
export default function ProductsPage() {
  // State: array to store all products added by user
  const [products, setProducts] = useState([]);
  // State: array to store cart items (objects with product details and quantity)
  const [cart, setCart] = useState([]);
  // State: string for search input value
  const [searchTerm, setSearchTerm] = useState('');
  // State: object for customer form data
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  // State: string for new product title input value
  const [title, setTitle] = useState('');
  // State: string for new product price input value
  const [price, setPrice] = useState('');
  // State: string for new product front image URL input value
  const [frontImage, setFrontImage] = useState('');
  // State: string for new product back image URL input value
  const [backImage, setBackImage] = useState('');
  // State: string for new product description input value
  const [description, setDescription] = useState('');
  // State: boolean to track validation error when adding product
  const [saveError, setSaveError] = useState('');
  // State: boolean to track loading while products are fetched from MongoDB
  const [loading, setLoading] = useState(true);
  // State: string to store any error returned while loading products from MongoDB
  const [loadError, setLoadError] = useState('');
  // State: boolean to track saving while a new product is posted to MongoDB
  const [isSaving, setIsSaving] = useState(false);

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
        // Normalise saved products so older and newer field names both render
        const normalised = data.map((product) => ({
          // Keep the MongoDB id as the card key and cart identifier
          ...product,
          // Use title or fall back to name when rendering the card title
          title: product.title || product.name || '',
          // Use frontImage or fall back to the single image field
          frontImage: product.frontImage || product.image || '',
          // Use backImage or fall back to the front image for the flip side
          backImage: product.backImage || product.frontImage || product.image || '',
        // Close the normalised product object mapping
        }));
        // Store the MongoDB products so they remain after a page refresh
        setProducts(normalised);
      // Handle any failure while loading products from MongoDB
      } catch (err) {
        // Keep the catalogue empty when MongoDB loading fails
        setProducts([]);
        // Show the loading failure message above the empty catalogue
        setLoadError(err.message);
      // Finish loading after success or failure of the products request
      } finally {
        // Stop the loading indicator after the request finishes
        setLoading(false);
      // Close the finally block for the products request
      }
    // Close the async products loader function
    };

    // Start loading products as soon as the catalogue page mounts
    loadProducts();
  // Run the loader only once when the catalogue page first mounts
  }, []);

  // Function to save a new product to MongoDB through the products API
  const handleAddProduct = async (e) => {
    // Prevent default form reload
    e.preventDefault();
    // Reset validation error
    setSaveError('');

    // Validate that title is not empty
    if (!title || title.trim() === '') {
      // Show error if title is empty
      setSaveError('Title is required');
      return;
    }

    // Validate that price is not empty
    if (!price || price.trim() === '') {
      // Show error if price is empty
      setSaveError('Price is required');
      return;
    }

    // Validate that front image is not empty
    if (!frontImage || frontImage.trim() === '') {
      // Show error if front image is empty
      setSaveError('Front image URL is required');
      return;
    }

    // Validate that back image is not empty
    if (!backImage || backImage.trim() === '') {
      // Show error if back image is empty
      setSaveError('Back image URL is required');
      return;
    }

    // Start saving the new product to MongoDB
    setIsSaving(true);
    // Start the save request inside a try block so failures show on the page
    try {
      // Send the entered product fields to the MongoDB-backed API route
      const response = await fetch('/api/products', {
        // Send the product data as a POST request
        method: 'POST',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send the entered fields as a JSON string to the API route
        body: JSON.stringify({
          // Send the entered product title to MongoDB
          title,
          // Send the entered price as a number to MongoDB
          price: Number(price),
          // Send the entered front image URL to MongoDB
          frontImage,
          // Send the entered back image URL to MongoDB
          backImage,
          // Send the entered description or an empty string to MongoDB
          description: description || '',
        // Close the JSON body sent to the products API
        }),
      // Close the fetch options passed to the products API
      });

      // Read the parsed API response body before checking its status
      const saved = await response.json().catch(() => ({}));

      // Stop without adding a card when MongoDB did not save the product
      if (!response.ok) {
        // Show the API validation or database error in the form
        setSaveError(saved.error || 'Failed to save product to MongoDB');
        // Exit the submit handler after showing the save error
        return;
      }

      // Normalise the saved product so the flip card renders every field
      const newProduct = {
        // Keep every field returned by MongoDB for this saved product
        ...saved,
        // Use the MongoDB id returned by the API as the card key
        id: saved.id || saved._id,
        // Keep the saved title for the front and back card headings
        title: saved.title || title,
        // Keep the saved front image or fall back to the entered URL
        frontImage: saved.frontImage || saved.image || frontImage,
        // Keep the saved back image or fall back to the entered URL
        backImage: saved.backImage || backImage,
        // Keep the saved description or fall back to the entered text
        description: saved.description || description || 'No description available',
      // Close the normalised saved product object
      };

      // Add the MongoDB-saved product to the top of the products list
      setProducts((prevProducts) => [newProduct, ...prevProducts]);
      // Clear the title field after the product is saved to MongoDB
      setTitle('');
      // Clear the price field after the product is saved to MongoDB
      setPrice('');
      // Clear the front image field after the product is saved to MongoDB
      setFrontImage('');
      // Clear the back image field after the product is saved to MongoDB
      setBackImage('');
      // Clear the description field after the product is saved to MongoDB
      setDescription('');
    // Handle network failures while saving the product to MongoDB
    } catch (err) {
      // Show the save failure message in the add product form
      setSaveError(err.message || 'Failed to save product to MongoDB');
    // Finish the saving state after success or failure
    } finally {
      // Stop the saving indicator after the request finishes
      setIsSaving(false);
    // Close the finally block for the save request
    }
  // Close the add product submit handler function
  };

  // Handle new product title input change
  const handleTitleChange = (e) => {
    // Save typed title value
    setTitle(e.target.value);
    // Clear previous error on input
    setSaveError('');
  };

  // Handle new product price input change
  const handlePriceChange = (e) => {
    // Save typed price value
    setPrice(e.target.value);
    // Clear previous error on input
    setSaveError('');
  };

  // Handle new product front image input change
  const handleFrontImageChange = (e) => {
    // Save typed front image URL
    setFrontImage(e.target.value);
    // Clear previous error on input
    setSaveError('');
  };

  // Handle new product back image input change
  const handleBackImageChange = (e) => {
    // Save typed back image URL
    setBackImage(e.target.value);
    // Clear previous error on input
    setSaveError('');
  };

  // Handle new product description input change
  const handleDescriptionChange = (e) => {
    // Save typed description value
    setDescription(e.target.value);
    // Clear previous error on input
    setSaveError('');
  };

  // Handle customer form input changes
  const handleInputChange = (e) => {
    // Get name and value from input
    const { name, value } = e.target;

    // Update customer state
    setCustomer(prev => ({ ...prev, [name]: value }));
  };

  // Function to add product to cart
  const addToCart = (product) => {
    // Update cart state using previous state
    setCart(prevCart => {
      // Check if product already in cart
      const existingItem = prevCart.find(item => item.id === product.id);

      // If exists, increase quantity
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      // Otherwise add new item with quantity 1
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // Function to remove item from cart
  const removeFromCart = (productId) => {
    // Filter out item with matching id
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  // Function to calculate total items in cart
  const getTotalItems = () => {
    // Sum up all quantities
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  // Function to calculate total price
  const getTotalPrice = () => {
    // Sum up price * quantity for each item
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  // Function to handle cart form submission
  const handleSubmit = (e) => {
    // Prevent page reload
    e.preventDefault();

    // Check if cart is empty
    if (cart.length === 0) {
      alert('Cart is empty!');
      return;
    }

    // Show invoice alert with customer info and totals
    alert(
      `Invoice\n` +
      `Customer: ${customer.name}\n` +
      `Phone: ${customer.phone}\n` +
      `Items: ${getTotalItems()}\n` +
      `Total: $${getTotalPrice().toFixed(2)}`
    );

    // Clear cart after order
    setCart([]);

    // Reset form
    setCustomer({ name: '', phone: '' });
  };

  // Filter products based on search term
  const filteredProducts = products.filter(product =>
    // Match the search text against title or name case-insensitively
    (product.title || product.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  // Close the filtered products calculation
  );

  // Render main page
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Page title */}
      <h1>Product Catalogue</h1>

      {/* Loading error message shown when MongoDB products cannot be loaded */}
      {loadError && (
        <div style={{ color: 'red', marginBottom: '10px' }}>Error: {loadError}</div>
      )}

      {/* Loading message shown while MongoDB products are being fetched */}
      {loading && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>Loading products...</p>
      )}

      {/* Search input */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search products by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
      </div>

      {/* Add product form */}
      <section style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Add New Product</h2>

        {/* Validation error message */}
        {saveError && (
          <div style={{ color: 'red', marginBottom: '10px' }}>Error: {saveError}</div>
        )}

        {/* Form to add a new product */}
        <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Title input */}
          <input
            type="text"
            placeholder="Product title"
            value={title}
            onChange={handleTitleChange}
            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {/* Price input */}
          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={handlePriceChange}
            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {/* Front image URL input */}
          <input
            type="text"
            placeholder="Front image URL"
            value={frontImage}
            onChange={handleFrontImageChange}
            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {/* Back image URL input */}
          <input
            type="text"
            placeholder="Back image URL"
            value={backImage}
            onChange={handleBackImageChange}
            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {/* Description input */}
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={handleDescriptionChange}
            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {/* Submit button to add product */}
          <button
            type="submit"
            disabled={isSaving}
            style={{ padding: '10px', backgroundColor: isSaving ? '#999' : '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer' }}
          >
            {/* Show saving text while MongoDB stores the new product */}
            {isSaving ? 'Saving...' : 'Add Product'}
          </button>
        </form>
      </section>

      {/* Products grid */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Products ({filteredProducts.length})</h2>

        {/* Show empty state when MongoDB has no products to display */}
        {!loading && products.length === 0 && (
          <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>No products found, please add new product</p>
        )}

        {/* Grid layout for product cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {/* Map through filtered products and render ProductCard for each */}
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
            />
          ))}
        </div>

        {/* Message when no products match search */}
        {filteredProducts.length === 0 && products.length > 0 && (
          <p style={{ textAlign: 'center', color: '#666' }}>No products found matching &quot;{searchTerm}&quot;</p>
        )}
      </section>

      {/* Cart / Invoice section */}
      <section style={{ borderTop: '2px solid #eee', paddingTop: '20px' }}>
        <h2>Cart / Invoice</h2>

        {/* Customer form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h3>Customer Details</h3>

          {/* Name input */}
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Name:</label>
            <input
              type="text"
              name="name"
              value={customer.name}
              onChange={handleInputChange}
              placeholder="Enter your name"
              required
              style={{ width: '100%', padding: '8px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
          </div>

          {/* Phone input */}
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Phone:</label>
            <input
              type="tel"
              name="phone"
              value={customer.phone}
              onChange={handleInputChange}
              placeholder="Enter your phone"
              required
              style={{ width: '100%', padding: '8px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={cart.length === 0}
            style={{
              padding: '12px 24px',
              backgroundColor: cart.length === 0 ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
              fontSize: '16px'
            }}
          >
            Place Order
          </button>
        </form>

        {/* Cart items list */}
        <div style={{ marginBottom: '20px' }}>
          {cart.length === 0 ? (
            <p style={{ color: '#666' }}>Cart is empty</p>
          ) : (
            cart.map(item => (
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
                {/* Item info */}
                <div style={{ flex: 1 }}>
                  <strong>{item.title || item.name}</strong>
                  <br />
                  <small>
                    ${item.price} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
                  </small>
                </div>

                {/* Remove button */}
                <button
                  type="button"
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
            ))
          )}
        </div>

        {/* Totals */}
        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
          <p>Total Items: {getTotalItems()}</p>
          <p>Total Price: ${getTotalPrice().toFixed(2)}</p>
        </div>
      </section>
    </div>
  );
}
