'use client';

// Import React hooks for state, effects, and transitions
import { useState, useEffect, useTransition } from 'react';

// Cache object to store product list for fast loading
const productCache = { data: null, timestamp: 0 };
// Cache validity duration in milliseconds (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;

// Simulated products fetched from an API or database
const allProducts = [
  { id: '1', name: 'Face Cream', price: 120, stock: 50 },
  { id: '2', name: 'Lipstick', price: 80, stock: 30 },
  { id: '3', name: 'Shampoo', price: 150, stock: 20 },
  { id: '4', name: 'Lotion', price: 100, stock: 40 },
];

// Simulated customers fetched from a database
const allCustomers = [
  { id: 'c1', name: 'Alice', phone: '1234567890' },
  { id: 'c2', name: 'Bob', phone: '0987654321' },
  { id: 'c3', name: 'Charlie', phone: '1122334455' },
];

// Initial empty orders array simulating database records
const initialOrders = [];

export default function OrdersPage() {
  // State for list of products used in order creation dropdown
  const [products, setProducts] = useState([]);
  // State for list of customers used in order creation dropdown
  const [customers, setCustomers] = useState([]);
  // State for list of all orders shown in the table
  const [orders, setOrders] = useState([]);
  // State for loading status while fetching or saving orders
  const [loading, setLoading] = useState(false);
  // State for error messages from validation or stock checks
  const [error, setError] = useState('');
  // State for new order form customer name input
  const [customerName, setCustomerName] = useState('');
  // State for selected product id in the form
  const [selectedProductId, setSelectedProductId] = useState('');
  // State for quantity input in the form
  const [quantity, setQuantity] = useState('');
  // React transition for handling async order saving with loading state
  const [isPending, startTransition] = useTransition();
  // State for current date set after page loads to avoid prerender error
  const [today, setToday] = useState('');

  // Fetch products and customers with caching on component mount
  useEffect(() => {
    // Async function to load reference data for order creation
    const loadReferenceData = async () => {
      try {
        const now = Date.now();
        // Use cached products if still valid to avoid refetching
        if (productCache.data && now - productCache.timestamp < CACHE_DURATION) {
          // Set products from cache for fast loading
          setProducts(productCache.data);
        } else {
          // TODO: fetch products from GET /api/products endpoint
          // Simulate fetching products from an API
          setProducts(allProducts);
          // Update cache with fresh product data and timestamp
          productCache.data = allProducts;
          productCache.timestamp = now;
        }
        // TODO: fetch customers from GET /api/customers endpoint
        // Simulate fetching customers from a database
        setCustomers(allCustomers);
        // Load existing orders from database
        setOrders(initialOrders);
      } catch (err) {
        // Save error message if data fetching fails
        setError(err.message);
      }
    };

    // Start loading reference data
    loadReferenceData();
    // Set current date after page loads to avoid prerender error
    setToday(new Date().toDateString());
  }, []);

  // Compute total price directly from selected product and quantity
  const product = products.find(p => p.id === selectedProductId);
  const qty = Number(quantity);
  const computedTotal = product && !isNaN(qty) && qty > 0 ? product.price * qty : 0;

  // Server Action to create a new order in the database
  const createOrder = async (formData) => {
    // Mark saving as started
    setLoading(true);
    // Clear previous errors
    setError('');
    try {
      // Validate that customer name is not empty
      if (!customerName || customerName.trim() === '') {
        // Show error if customer name is empty
        throw new Error('Customer name is required');
      }
      // Validate that a product is selected
      if (!selectedProductId) {
        // Show error if no product selected
        throw new Error('Please select a product');
      }
      // Validate that quantity is not empty
      if (!quantity || quantity.trim() === '') {
        // Show error if quantity is empty
        throw new Error('Quantity is required');
      }
      // Parse quantity to a number
      const qty = Number(quantity);
      // Validate that quantity is a positive number
      if (isNaN(qty) || qty <= 0) {
        // Show error if quantity is invalid
        throw new Error('Quantity must be a positive number');
      }
      // Find the selected product to check stock and price
      const product = products.find(p => p.id === selectedProductId);
      // Exit if product not found
      if (!product) {
        // Show error if product not found
        throw new Error('Product not found');
      }
      // Check if requested quantity exceeds available stock
      if (qty > product.stock) {
        // Show error if stock is low
        throw new Error(`Stock is low. Only ${product.stock} items available`);
      }
      // Create new order object with all required fields
      const newOrder = {
        id: Date.now().toString(),
        customerName,
        productId: product.id,
        productName: product.name,
        quantity: qty,
        price: product.price,
        total: product.price * qty,
        date: new Date().toISOString(),
      };
      // TODO: call server action to save order in database (mutation create)
      // Add new order to orders state at the beginning
      setOrders([newOrder, ...orders]);
      // Clear form fields after successful order creation
      setCustomerName('');
      setSelectedProductId('');
      setQuantity('');
    } catch (err) {
      // Save error message from validation or stock check
      setError(err.message);
    } finally {
      // Mark saving as finished
      setLoading(false);
    }
  };

  // Server Action to delete an order from the database
  const deleteOrder = async (id) => {
    // Mark saving as started
    setLoading(true);
    // Clear previous errors
    setError('');
    try {
      // TODO: call server action to delete order from database (mutation delete)
      // Remove order from orders state by id
      setOrders(orders.filter(o => o.id !== id));
    } catch (err) {
      // Save error message if deletion fails
      setError(err.message);
    } finally {
      // Mark saving as finished
      setLoading(false);
    }
  };

  // Handle customer name input change
  const handleCustomerNameChange = (e) => {
    // Save typed customer name
    setCustomerName(e.target.value);
    // Clear previous error on user input
    setError('');
  };

  // Handle product selection change
  const handleProductChange = (e) => {
    // Save selected product id
    setSelectedProductId(e.target.value);
    // Clear previous error on user input
    setError('');
  };

  // Handle quantity input change
  const handleQuantityChange = (e) => {
    // Save typed quantity
    setQuantity(e.target.value);
    // Clear previous error on user input
    setError('');
  };

  // Handle order form submission using transition for loading state
  const handleSubmit = (e) => {
    // Prevent default form reload
    e.preventDefault();
    // Start transition to create order with loading state
    startTransition(() => {
      // Call server action to create order
      createOrder();
    });
  };

  // Compute total sales of today from orders
  const totalSalesToday = orders
    .filter(order => new Date(order.date).toDateString() === today)
    .reduce((sum, order) => sum + order.total, 0);

  // Show loading state while data is being fetched or saved
  if (loading || isPending) return <div>Loading orders...</div>;

  // Show error state if operation failed
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  // Render the orders page
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Page title */}
      <h1>Orders and Billing</h1>

      {/* Total sales of today card */}
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>Total Sales of Today</h3>
        <p style={{ fontSize: '28px', fontWeight: 'bold' }}>${totalSalesToday}</p>
      </div>

      {/* Create new order form */}
      <section style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Create New Order</h2>
        {/* Form to create an order with customer and product selection */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Customer name input field */}
          <input
            type="text"
            placeholder="Customer name"
            value={customerName}
            onChange={handleCustomerNameChange}
            style={{ padding: '8px' }}
          />
          {/* Product selection dropdown */}
          <select
            value={selectedProductId}
            onChange={handleProductChange}
            style={{ padding: '8px' }}
          >
            <option value="">Select product</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} - ${product.price} (Stock: {product.stock})
              </option>
            ))}
          </select>
          {/* Quantity input field */}
          <input
            type="number"
            placeholder="Quantity"
            value={quantity}
            onChange={handleQuantityChange}
            style={{ padding: '8px' }}
          />
          {/* Display auto-calculated total price */}
          <p>Total Price: ${computedTotal}</p>
          {/* Submit button to save order */}
          <button
            type="submit"
            disabled={!customerName || !selectedProductId || !quantity}
            style={{ padding: '8px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Create Order
          </button>
        </form>
      </section>

      {/* Orders list section */}
      <section>
        <h2>All Orders</h2>
        {/* Show message when no orders available */}
        {orders.length === 0 ? (
          <p>No orders found</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            {/* Table header row */}
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd' }}>
                <th style={{ textAlign: 'left', padding: '10px' }}>Customer</th>
                <th style={{ textAlign: 'left', padding: '10px' }}>Product</th>
                <th style={{ textAlign: 'left', padding: '10px' }}>Quantity</th>
                <th style={{ textAlign: 'left', padding: '10px' }}>Total</th>
                <th style={{ textAlign: 'left', padding: '10px' }}>Date</th>
                <th style={{ textAlign: 'left', padding: '10px' }}>Action</th>
              </tr>
            </thead>
            {/* Table body with order rows */}
            <tbody>
              {orders.map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{order.customerName}</td>
                  <td style={{ padding: '10px' }}>{order.productName}</td>
                  <td style={{ padding: '10px' }}>{order.quantity}</td>
                  <td style={{ padding: '10px' }}>${order.total}</td>
                  <td style={{ padding: '10px' }}>{new Date(order.date).toLocaleDateString()}</td>
                  <td style={{ padding: '10px' }}>
                    <button
                      onClick={() => deleteOrder(order.id)}
                      style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
