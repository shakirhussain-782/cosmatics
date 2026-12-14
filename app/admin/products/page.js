'use client';

// Import React hooks for state management and loading products on mount
import { useEffect, useState } from 'react';

// Main admin products page where only the admin adds, edits, and deletes
export default function AdminProductsPage() {
  // State: array of products loaded from MongoDB for administration
  const [products, setProducts] = useState([]);
  // State: boolean to track loading while products are fetched
  const [loading, setLoading] = useState(true);
  // State: string to store any error while loading products
  const [loadError, setLoadError] = useState('');
  // State: string for the new product title input value
  const [title, setTitle] = useState('');
  // State: string for the new product price input value
  const [price, setPrice] = useState('');
  // State: string for the new product front image URL input value
  const [frontImage, setFrontImage] = useState('');
  // State: string for the new product back image URL input value
  const [backImage, setBackImage] = useState('');
  // State: string for the new product description input value
  const [description, setDescription] = useState('');
  // State: string for the new product category input value
  const [category, setCategory] = useState('');
  // State: string for the new product stock input value
  const [stock, setStock] = useState('');
  // State: string for add or edit validation and API errors
  const [saveError, setSaveError] = useState('');
  // State: string for success messages after add, edit, or delete
  const [message, setMessage] = useState('');
  // State: boolean to disable buttons while an admin action is saving
  const [isSaving, setIsSaving] = useState(false);
  // State: id of the product currently being edited or empty string
  const [editingId, setEditingId] = useState('');
  // State: object holding every editable field for the edited product
  const [editForm, setEditForm] = useState({ title: '', price: '', frontImage: '', backImage: '', description: '', category: '', stock: '' });

  // Load saved products from MongoDB through the products API on mount
  useEffect(() => {
    // Define the async loader that reads products for the admin list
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
        // Normalise saved products so every admin field always exists
        const normalised = list.map((product) => ({
          // Keep every MongoDB field returned by the products API
          ...product,
          // Use the plain id or MongoDB _id for edit and delete calls
          id: product.id || product._id,
          // Use title or fall back to name when rendering the row
          title: product.title || product.name || '',
          // Use the single image field or fall back to the front image URL
          image: product.image || product.frontImage || '',
          // Keep the saved front image URL for the edit form
          frontImage: product.frontImage || product.image || '',
          // Keep the saved back image URL for the edit form
          backImage: product.backImage || '',
          // Keep the saved description text for the edit form
          description: product.description || '',
          // Keep the saved category text for the row and edit form
          category: product.category || '',
          // Keep the saved stock value or fall back to zero
          stock: typeof product.stock === 'number' ? product.stock : 0,
        // Close the normalised admin product object mapping
        }));
        // Store the MongoDB products for the admin list
        setProducts(normalised);
      // Handle any failure while loading products from MongoDB
      } catch (err) {
        // Keep the admin list empty when product loading fails
        setProducts([]);
        // Show the loading failure message above the empty list
        setLoadError(err.message);
      // Finish loading after success or failure of the products request
      } finally {
        // Stop the loading indicator after the request finishes
        setLoading(false);
      // Close the finally block for the products request
      }
    // Close the async admin products loader function
    };
    // Start loading products as soon as the admin page mounts
    loadProducts();
  // Run the loader only once when the admin page first mounts
  }, []);

  // Function to save a new product from the admin add form to MongoDB
  const handleAddSubmit = async (e) => {
    // Prevent the browser form reload on submit
    e.preventDefault();
    // Clear previous messages before submitting the add form
    setSaveError('');
    setMessage('');
    // Stop when the admin did not enter a product title
    if (!title.trim()) {
      // Show the title validation error in the admin form
      setSaveError('Title is required');
      // Exit the submit handler after showing the validation error
      return;
    }
    // Stop when the admin did not enter a product price
    if (!price || String(price).trim() === '') {
      // Show the price validation error in the admin form
      setSaveError('Price is required');
      // Exit the submit handler after showing the validation error
      return;
    }
    // Start saving so the add button shows the saving state
    setIsSaving(true);
    // Start the save request inside a try block so failures show here
    try {
      // Send the entered product fields to the MongoDB products API
      const response = await fetch('/api/products', {
        // Send the product data as a POST request
        method: 'POST',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send every entered admin field as a JSON string to the API
        body: JSON.stringify({ title, name: title, price: Number(price), frontImage, backImage, description, category, stock }),
      // Close the fetch options passed to the products API
      });
      // Read the parsed API response body before checking its status
      const saved = await response.json().catch(() => ({}));
      // Stop without adding a row when MongoDB did not save the product
      if (!response.ok) {
        // Show the API validation or database error in the form
        setSaveError(saved.error || 'Failed to save product');
        // Exit the submit handler after showing the save error
        return;
      }
      // Normalise the saved product so the admin row renders every field
      const newProduct = { ...saved, id: saved.id || saved._id, title: saved.title || title, image: saved.image || saved.frontImage || frontImage, frontImage: saved.frontImage || frontImage, backImage: saved.backImage || backImage, description: saved.description || description, category: saved.category || category, stock: typeof saved.stock === 'number' ? saved.stock : Number(stock) || 0 };
      // Add the MongoDB-saved product to the top of the admin list
      setProducts((prevProducts) => [newProduct, ...prevProducts]);
      // Show the success message after the product is saved
      setMessage('Product added successfully');
      // Clear the title field after the product is saved
      setTitle('');
      // Clear the price field after the product is saved
      setPrice('');
      // Clear the front image field after the product is saved
      setFrontImage('');
      // Clear the back image field after the product is saved
      setBackImage('');
      // Clear the description field after the product is saved
      setDescription('');
      // Clear the category field after the product is saved
      setCategory('');
      // Clear the stock field after the product is saved
      setStock('');
    // Handle network failures while saving the new product
    } catch (err) {
      // Show the save failure message in the admin form
      setSaveError(err.message || 'Failed to save product');
    // Finish the saving state after success or failure
    } finally {
      // Stop the saving indicator after the request finishes
      setIsSaving(false);
    // Close the finally block for the add request
    }
  // Close the admin add product submit handler
  };

  // Function to open the inline edit form for one product row
  const startEdit = (product) => {
    // Clear previous form messages when opening the editor
    setSaveError('');
    setMessage('');
    // Remember which product row is being edited now
    setEditingId(product.id);
    // Fill the edit form with the current saved product values
    setEditForm({
      // Fill the edit title from the saved product title
      title: product.title || '',
      // Fill the edit price from the saved product price
      price: String(product.price ?? ''),
      // Fill the edit front image from the saved front image
      frontImage: product.frontImage || product.image || '',
      // Fill the edit back image from the saved back image
      backImage: product.backImage || '',
      // Fill the edit description from the saved description
      description: product.description || '',
      // Fill the edit category from the saved category
      category: product.category || '',
      // Fill the edit stock from the saved stock value
      stock: String(product.stock ?? 0),
    // Close the edit form values object
    });
  // Close the start edit function
  };

  // Function to close the inline edit form without saving changes
  const cancelEdit = () => {
    // Clear the editing product id to hide the edit form
    setEditingId('');
    // Clear any edit validation error when cancelling
    setSaveError('');
  // Close the cancel edit function
  };

  // Function to save edited fields for one product through the API
  const handleEditSubmit = async (e, productId) => {
    // Prevent the browser form reload on submit
    e.preventDefault();
    // Clear previous messages before submitting the edit form
    setSaveError('');
    setMessage('');
    // Start saving so the edit buttons show the saving state
    setIsSaving(true);
    // Start the update request inside a try block so failures show here
    try {
      // Send the edited fields to the single product API route
      const response = await fetch(`/api/products/${productId}`, {
        // Send the edited product data as a PUT request
        method: 'PUT',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send every edited admin field as a JSON string to the API
        body: JSON.stringify({ title: editForm.title, name: editForm.title, price: Number(editForm.price), frontImage: editForm.frontImage, backImage: editForm.backImage, description: editForm.description, category: editForm.category, stock: editForm.stock }),
      // Close the fetch options passed to the product API
      });
      // Read the parsed API response body before checking its status
      const updated = await response.json().catch(() => ({}));
      // Stop without changing the row when MongoDB did not save the edit
      if (!response.ok) {
        // Show the API validation or database error in the form
        setSaveError(updated.error || 'Failed to update product');
        // Exit the submit handler after showing the update error
        return;
      }
      // Replace the edited product in the admin list with fresh data
      setProducts((prevProducts) => prevProducts.map((item) => (item.id === productId ? { ...item, ...updated, id: updated.id || updated._id || productId, title: updated.title || editForm.title, image: updated.image || updated.frontImage || editForm.frontImage, frontImage: updated.frontImage || editForm.frontImage, backImage: updated.backImage || editForm.backImage, description: updated.description || editForm.description, category: updated.category || editForm.category, stock: typeof updated.stock === 'number' ? updated.stock : Number(editForm.stock) || 0 } : item)));
      // Close the inline edit form after the successful update
      setEditingId('');
      // Show the success message after the product is updated
      setMessage('Product updated successfully');
    // Handle network failures while saving the edited product
    } catch (err) {
      // Show the update failure message in the admin form
      setSaveError(err.message || 'Failed to update product');
    // Finish the saving state after success or failure
    } finally {
      // Stop the saving indicator after the request finishes
      setIsSaving(false);
    // Close the finally block for the edit request
    }
  // Close the admin edit product submit handler
  };

  // Function to delete one product from MongoDB after confirmation
  const handleDelete = async (product) => {
    // Ask the admin to confirm before deleting this product
    const confirmed = window.confirm(`Delete ${product.title || 'this product'}?`);
    // Stop the delete when the admin cancels the confirmation
    if (!confirmed) {
      // Exit the delete handler without calling the API
      return;
    }
    // Clear previous messages before calling the delete API
    setSaveError('');
    setMessage('');
    // Start deleting inside a try block so failures show on the page
    try {
      // Ask the single product API to delete this MongoDB product
      const response = await fetch(`/api/products/${product.id}`, { method: 'DELETE' });
      // Read the parsed API response body before checking its status
      const data = await response.json().catch(() => ({}));
      // Stop without removing the row when the delete did not succeed
      if (!response.ok) {
        // Show the API error on the admin page
        setSaveError(data.error || 'Failed to delete product');
        // Exit the delete handler after showing the delete error
        return;
      }
      // Remove the deleted product from the admin list state
      setProducts((prevProducts) => prevProducts.filter((item) => item.id !== product.id));
      // Close the edit form when the edited product was deleted
      if (editingId === product.id) {
        // Clear the editing id because the product no longer exists
        setEditingId('');
      }
      // Show the success message after the product is deleted
      setMessage('Product deleted successfully');
    // Handle network failures while calling the delete API
    } catch (err) {
      // Show the delete failure message on the admin page
      setSaveError(err.message || 'Failed to delete product');
    // Close the catch block for the delete request
    }
  // Close the admin delete product handler
  };

  // Render the admin page with add form and editable product list
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Admin page heading for product management only */}
      <h1 style={{ color: '#e91e63' }}>Admin Products</h1>

      {/* Admin shortcut links to the Admin Panel, CSV upload, and the client dashboard */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {/* Link to the Admin Panel landing page */}
        <a href="/admin" style={{ padding: '8px 14px', border: '1px solid #e91e63', color: '#e91e63', borderRadius: '20px', textDecoration: 'none', fontSize: '14px' }}>Admin Panel</a>
        {/* Link to the CSV upload admin page */}
        <a href="/admin/products/upload" style={{ padding: '8px 14px', border: '1px solid #e91e63', color: '#e91e63', borderRadius: '20px', textDecoration: 'none', fontSize: '14px' }}>Upload Products via CSV</a>
        {/* Link to the client dashboard viewed by customers */}
        <a href="/dashboard" style={{ padding: '8px 14px', border: '1px solid #ccc', color: '#555', borderRadius: '20px', textDecoration: 'none', fontSize: '14px' }}>Client Dashboard</a>
      {/* Close the admin shortcut links row */}
      </div>

      {/* Loading error message shown when products cannot be loaded */}
      {loadError && (
        <div style={{ color: 'red', marginBottom: '10px' }}>Error: {loadError}</div>
      )}

      {/* Add product form section used only by the admin */}
      <section style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ffe0ec', borderRadius: '12px' }}>
        {/* Add product heading for the admin form */}
        <h2 style={{ color: '#e91e63', marginTop: 0 }}>Add Product</h2>
        {/* Validation and API error message for the admin forms */}
        {saveError && <div style={{ color: 'red', marginBottom: '10px' }}>Error: {saveError}</div>}
        {/* Success message shown after add, edit, or delete actions */}
        {message && <div style={{ color: 'green', marginBottom: '10px' }}>{message}</div>}
        {/* Admin form that saves a new product to MongoDB */}
        <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '520px' }}>
          {/* Product name input for the new admin product */}
          <input type="text" placeholder="Product name" value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          {/* Price input for the new admin product */}
          <input type="number" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          {/* Front image URL input for the new admin product */}
          <input type="text" placeholder="Front image URL" value={frontImage} onChange={(e) => setFrontImage(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          {/* Back image URL input for the new admin product */}
          <input type="text" placeholder="Back image URL" value={backImage} onChange={(e) => setBackImage(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          {/* Description input for the new admin product */}
          <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          {/* Category input for the new admin product */}
          <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          {/* Stock input for the new admin product */}
          <input type="number" placeholder="Stock" value={stock} onChange={(e) => setStock(e.target.value)} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          {/* Submit button that saves the admin product to MongoDB */}
          <button type="submit" disabled={isSaving} style={{ padding: '11px', backgroundColor: isSaving ? '#999' : '#e91e63', color: 'white', border: 'none', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer', fontSize: '15px' }}>{isSaving ? 'Saving...' : 'Add Product'}</button>
        {/* Close the admin add product form */}
        </form>
      {/* Close the admin add product section */}
      </section>

      {/* Admin product list section with edit and delete actions */}
      <section>
        {/* Admin list heading with the current product count */}
        <h2 style={{ color: '#e91e63' }}>Products ({products.length})</h2>
        {/* Loading message shown while MongoDB products are fetched */}
        {loading && <p style={{ color: '#666' }}>Loading products...</p>}
        {/* Empty message shown when no products exist for the admin yet */}
        {!loading && products.length === 0 && <p style={{ color: '#666' }}>No products yet. Add a product above.</p>}
        {/* Map through MongoDB products and render one admin row each */}
        {products.map((product) => (
          // Single admin product block with details and actions
          <div key={product.id} style={{ border: '1px solid #ffe0ec', borderRadius: '12px', padding: '14px', marginBottom: '12px' }}>
            {/* Admin row layout with saved product info and action buttons */}
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Saved product thumbnail when an image URL exists */}
              {product.image ? (
                // Product thumbnail image loaded from the saved image URL
                <img src={product.image} alt={product.title} style={{ width: '90px', height: '90px', objectFit: 'contain' }} />
              ) : (
                // Placeholder box shown when the saved product has no image
                <div style={{ width: '90px', height: '90px', backgroundColor: '#fff0f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>No image</div>
              )}
              {/* Saved product details for the admin row */}
              <div style={{ flex: 1, minWidth: '180px' }}>
                {/* Saved product name in the admin row */}
                <strong>{product.title}</strong>
                {/* Saved product price in the admin row */}
                <p style={{ margin: '4px 0' }}>${product.price}</p>
                {/* Saved product category in the admin row */}
                {product.category && <p style={{ margin: '4px 0', color: '#888', fontSize: '13px' }}>{product.category}</p>}
                {/* Saved product stock in the admin row */}
                <p style={{ margin: '4px 0', color: '#666', fontSize: '13px' }}>Stock: {product.stock}</p>
              {/* Close the saved product details container */}
              </div>
              {/* Edit button that opens the inline edit form for this row */}
              <button type="button" onClick={() => startEdit(product)} style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
              {/* Delete button that removes this product from MongoDB */}
              <button type="button" onClick={() => handleDelete(product)} style={{ padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Delete</button>
            {/* Close the admin product row layout */}
            </div>
            {/* Inline edit form shown only for the row being edited */}
            {editingId === product.id && (
              // Edit form that saves changed fields through the product API
              <form onSubmit={(e) => handleEditSubmit(e, product.id)} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px', maxWidth: '520px' }}>
                {/* Edit title input filled from the saved product */}
                <input type="text" placeholder="Product name" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                {/* Edit price input filled from the saved product */}
                <input type="number" placeholder="Price" value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                {/* Edit front image input filled from the saved product */}
                <input type="text" placeholder="Front image URL" value={editForm.frontImage} onChange={(e) => setEditForm({ ...editForm, frontImage: e.target.value })} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                {/* Edit back image input filled from the saved product */}
                <input type="text" placeholder="Back image URL" value={editForm.backImage} onChange={(e) => setEditForm({ ...editForm, backImage: e.target.value })} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                {/* Edit description input filled from the saved product */}
                <input type="text" placeholder="Description" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                {/* Edit category input filled from the saved product */}
                <input type="text" placeholder="Category" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                {/* Edit stock input filled from the saved product */}
                <input type="number" placeholder="Stock" value={editForm.stock} onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })} style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                {/* Edit action row with save and cancel buttons */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  {/* Save button that writes edited fields to MongoDB */}
                  <button type="submit" disabled={isSaving} style={{ padding: '10px 18px', backgroundColor: isSaving ? '#999' : '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: isSaving ? 'not-allowed' : 'pointer' }}>{isSaving ? 'Saving...' : 'Save'}</button>
                  {/* Cancel button that closes the edit form without saving */}
                  <button type="button" onClick={cancelEdit} style={{ padding: '10px 18px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                {/* Close the edit action buttons row */}
                </div>
              {/* Close the inline edit form for this product */}
              </form>
            )}
          {/* Close the single admin product block */}
          </div>
        // Close the mapped admin product blocks
        ))}
      {/* Close the admin product list section */}
      </section>
    {/* Close the admin products page container */}
    </div>
  // Close the admin products page return statement
  );
// Close the admin products page component
}
