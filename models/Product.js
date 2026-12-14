// Import mongoose so this file can define the Product schema
import mongoose from 'mongoose';

// Define the Product schema saved in the cosmatics2 database
const productSchema = new mongoose.Schema(
  // Define every field a product can store
  {
    // Store the product title typed by the admin on the catalogue page
    title: { type: String, required: true, trim: true },
    // Store the same title as name for pages that expect a name field
    name: { type: String, required: true, trim: true },
    // Store the product price as a number entered by the admin
    price: { type: Number, required: true, min: 0 },
    // Store the original price before any discount
    oldPrice: { type: Number, default: null },
    // Store the front image URL typed by the admin
    frontImage: { type: String, default: '' },
    // Store the back image URL typed by the admin
    backImage: { type: String, default: '' },
    // Store the main image URL for pages that expect a single image field
    image: { type: String, default: '' },
    // Store the optional description typed by the admin
    description: { type: String, default: '' },
    // Store the optional category typed by the admin
    category: { type: String, default: '' },
    // Store available stock used by the orders page
    stock: { type: Number, default: 0, min: 0 },
    // Store rating values used by the catalogue cards
    rating: {
      // Store how many stars the product received
      rate: { type: Number, default: 0 },
      // Store how many ratings the product received
      count: { type: Number, default: 0 },
    // Close the rating object definition
    },
  // Close the schema fields object definition
  },
  // Let mongoose maintain createdAt and updatedAt timestamps automatically
  { timestamps: true }
);

// Reuse the Product model after hot reloads and create it on first use
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

// Export the Product model for the API route and server pages
export default Product;
