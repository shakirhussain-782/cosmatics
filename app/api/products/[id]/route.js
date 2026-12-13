// Import NextResponse so the route can return JSON responses
import { NextResponse } from 'next/server';

// Import mongoose to validate MongoDB product ids before queries
import mongoose from 'mongoose';

// Import the MongoDB Atlas connection helper for the cosmatics2 database
import connectDB from '../../../../lib/mongodb';

// Import the Product model so admin edits and deletes reach MongoDB
import Product from '../../../../models/Product';

// Handle PUT requests by updating one product for the admin page
export async function PUT(request, context) {
  // Start the update inside a try block so errors return JSON
  try {
    // Read the dynamic product id from the route parameters
    const { id } = await context.params;
    // Stop when the product id is not a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      // Return a not found response for malformed product ids
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    // Read the edited product fields sent by the admin page
    const body = await request.json().catch(() => ({}));
    // Read the edited title from title or fall back to name
    const title = String(body.title || body.name || '').trim();
    // Read the edited price and convert it to a number
    const price = Number(body.price);
    // Stop when the edited title is empty
    if (!title) {
      // Return a validation error asking for the product title
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }
    // Stop when the edited price is missing or invalid
    if (body.price === undefined || body.price === '' || Number.isNaN(price) || price < 0) {
      // Return a validation error asking for a valid product price
      return NextResponse.json({ error: 'Price is required and must be a valid number' }, { status: 400 });
    }
    // Read the edited front image URL from frontImage or image
    const frontImage = String(body.frontImage || body.image || '');
    // Read the edited back image URL sent by the admin
    const backImage = String(body.backImage || '');
    // Read the edited description text sent by the admin
    const description = String(body.description || '');
    // Read the edited category text sent by the admin
    const category = String(body.category || '');
    // Read the edited stock value sent by the admin
    const parsedStock = parseInt(String(body.stock ?? '0'), 10);
    // Use zero stock when the edited stock value is invalid
    const stock = Number.isNaN(parsedStock) || parsedStock < 0 ? 0 : parsedStock;
    // Connect to MongoDB Atlas using the cosmatics2 database
    await connectDB();
    // Update the product in MongoDB and return the fresh document
    const product = await Product.findByIdAndUpdate(
      // Target the product by its validated MongoDB id
      id,
      // Set the edited admin fields on the stored product
      {
        // Save the edited title in the title field
        title,
        // Save the edited title in the name field for older pages
        name: title,
        // Save the edited price in the price field
        price,
        // Save the edited front image in the frontImage field
        frontImage,
        // Save the edited front image in the image field too
        image: frontImage,
        // Save the edited back image in the backImage field
        backImage,
        // Save the edited description in the description field
        description,
        // Save the edited category in the category field
        category,
        // Save the edited stock in the stock field
        stock,
      // Close the update object passed to the query
      },
      // Return the updated document and run schema validation
      { new: true, runValidators: true }
    // Close the findByIdAndUpdate call
    );
    // Stop when no product exists with the requested id
    if (!product) {
      // Return a not found response for the missing product
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    // Return the updated product with a plain id for the admin list
    return NextResponse.json({ ...product.toObject(), id: product._id.toString() });
  // Handle validation and database errors with JSON responses
  } catch (error) {
    // Return a server error status with a readable error message
    return NextResponse.json({ error: error.message }, { status: 500 });
  // Close the catch block for the product update handler
  }
// Close the product PUT handler function
}

// Handle DELETE requests by removing one product for the admin page
export async function DELETE(request, context) {
  // Start the delete inside a try block so errors return JSON
  try {
    // Read the dynamic product id from the route parameters
    const { id } = await context.params;
    // Stop when the product id is not a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      // Return a not found response for malformed product ids
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    // Connect to MongoDB Atlas using the cosmatics2 database
    await connectDB();
    // Delete the product document from MongoDB by its id
    const product = await Product.findByIdAndDelete(id);
    // Stop when no product exists with the requested id
    if (!product) {
      // Return a not found response for the missing product
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    // Return a success message for the deleted product
    return NextResponse.json({ message: 'Product deleted' });
  // Handle database errors with a JSON response
  } catch (error) {
    // Return a server error status with a readable error message
    return NextResponse.json({ error: error.message }, { status: 500 });
  // Close the catch block for the product delete handler
  }
// Close the product DELETE handler function
}
