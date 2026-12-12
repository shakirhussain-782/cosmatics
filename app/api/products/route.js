// Import NextResponse so the route can return JSON responses
import { NextResponse } from 'next/server';

// Import the MongoDB Atlas connection helper for the cosmatics2 database
import connectDB from '../../../lib/mongodb';

// Import the Product model so products can be read from and saved to MongoDB
import Product from '../../../models/Product';

// Handle GET requests by returning every saved product from MongoDB
export async function GET() {
  // Start the database read inside a try block so errors return JSON
  try {
    // Connect to MongoDB Atlas using the cosmatics2 database
    await connectDB();
    // Read all products from MongoDB with the newest products first
    const products = await Product.find({}).sort({ createdAt: -1 }).lean();
    // Add a plain id field while keeping the MongoDB _id field
    const data = products.map((product) => ({ ...product, id: product._id.toString() }));
    // Return the products as JSON so listing pages can render them
    return NextResponse.json(data);
  // Catch database errors and return them as a JSON error response
  } catch (error) {
    // Return a server error status with a readable error message
    return NextResponse.json({ error: error.message }, { status: 500 });
  // Close the catch block for the GET handler
  }
// Close the GET handler function
}

// Handle POST requests by saving one new admin product to MongoDB
export async function POST(request) {
  // Start the database save inside a try block so errors return JSON
  try {
    // Read the JSON body sent by the catalogue or dashboard form
    const body = await request.json();
    // Read the product title from title or fall back to name
    const title = String(body.title || body.name || '').trim();
    // Read the product price and convert it to a number
    const price = Number(body.price);
    // Read the front image URL or fall back to the single image field
    const frontImage = body.frontImage || body.image || '';
    // Read the back image URL typed by the admin
    const backImage = body.backImage || '';
    // Read the optional description typed by the admin
    const description = body.description || '';
    // Read the optional category typed by the admin
    const category = body.category || '';
    // Read the optional stock value typed by the admin
    const stock = body.stock === undefined || body.stock === '' ? 0 : Number(body.stock);
    // Stop when the admin did not enter a product title
    if (!title) {
      // Return a validation error asking for the product title
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    // Close the title validation block
    }

    // Stop when the admin did not enter a valid non-negative price
    if (body.price === undefined || body.price === '' || Number.isNaN(price) || price < 0) {
      // Return a validation error asking for a valid product price
      return NextResponse.json({ error: 'Price is required and must be a valid number' }, { status: 400 });
    // Close the price validation block
    }

    // Connect to MongoDB Atlas using the cosmatics2 database
    await connectDB();
    // Save the new product to MongoDB so it survives page refreshes
    const product = await Product.create({
      // Save the entered title in the title field
      title,
      // Save the entered title in the name field for older pages
      name: title,
      // Save the entered price in the price field
      price,
      // Save the entered front image URL in the frontImage field
      frontImage,
      // Save the entered back image URL in the backImage field
      backImage,
      // Save the entered image in the image field for older pages
      image: frontImage,
      // Save the entered or empty description in the description field
      description,
      // Save the entered or empty category in the category field
      category,
      // Save the entered or default stock in the stock field
      stock,
    // Close the product object passed to Product.create
    });
    // Convert the saved mongoose document to a plain object with a plain id
    const savedProduct = { ...product.toObject(), id: product._id.toString() };
    // Return the saved product with a created status code
    return NextResponse.json(savedProduct, { status: 201 });
  // Catch validation and database errors and return them as JSON
  } catch (error) {
    // Return a server error status with a readable error message
    return NextResponse.json({ error: error.message }, { status: 500 });
  // Close the catch block for the POST handler
  }
// Close the POST handler function
}
