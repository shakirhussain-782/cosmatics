// Import NextResponse so the route can return JSON responses
import { NextResponse } from 'next/server';

// Import the MongoDB Atlas connection helper for the cosmatics2 database
import connectDB from '../../../../lib/mongodb';

// Import the Product model so CSV rows can be saved as products
import Product from '../../../../models/Product';

// Handle POST requests by saving parsed CSV product rows to MongoDB
export async function POST(request) {
  // Start the upload inside a try block so errors return JSON
  try {
    // Read the parsed CSV product rows sent by the upload page
    const body = await request.json().catch(() => ({}));
    // Read the products array from the request body
    const rows = Array.isArray(body.products) ? body.products : null;

    // Stop when the request did not contain a products array
    if (!rows) {
      // Return a validation error asking for CSV product rows
      return NextResponse.json({ error: 'No products found in CSV' }, { status: 400 });
    // Close the missing products array block
    }

    // Connect to MongoDB Atlas using the cosmatics2 database
    await connectDB();
    // Count products successfully saved during this upload
    let uploaded = 0;
    // Collect one readable error per skipped or failed row
    const errors = [];

    // Save each CSV row as a product and skip invalid rows with errors
    for (let index = 0; index < rows.length; index++) {
      // Read the current CSV row from the products array
      const row = rows[index] || {};
      // Keep the original CSV line number for error messages
      const rowNumber = Number(row.rowNumber) || index + 2;
      // Read the product name from the name or title field
      const name = String(row.name || row.title || '').trim();
      // Read the price value exactly as sent by the CSV parser
      const price = Number(row.price);

      // Skip rows without a name and record why they were skipped
      if (!name) {
        // Record the missing name error for this CSV row
        errors.push(`Row ${rowNumber}: Name is required`);
        // Move to the next CSV row without saving this one
        continue;
      }

      // Skip rows without a valid non-negative price value
      if (row.price === '' || row.price === undefined || row.price === null || Number.isNaN(price) || price < 0) {
        // Record the invalid price error for this CSV row
        errors.push(`Row ${rowNumber}: Price is required`);
        // Move to the next CSV row without saving this one
        continue;
      }

      // Read the optional category text for this CSV row
      const category = String(row.category || '').trim();
      // Read the optional image URL sent for this CSV row
      const image = String(row.image || row.frontImage || '').trim();
      // Read the optional stock text sent for this CSV row
      const parsedStock = parseInt(String(row.stock || '0'), 10);
      // Use zero stock when the CSV stock value is missing or invalid
      const stock = Number.isNaN(parsedStock) || parsedStock < 0 ? 0 : parsedStock;

      // Save this row inside its own try block so one bad row cannot stop the rest
      try {
        // Save the CSV row as a MongoDB product in cosmatics2
        await Product.create({
          // Save the CSV name as the product title
          title: name,
          // Save the CSV name as the product name field too
          name,
          // Save the validated numeric price
          price,
          // Save the CSV image as the front image URL
          frontImage: image,
          // Save the CSV image as the main image field too
          image,
          // Save an empty back image because CSV rows have no back image
          backImage: '',
          // Save the CSV category for display on the products page
          category,
          // Save the parsed stock quantity for this product
          stock,
          // Save an empty description because CSV rows have no description
          description: '',
        // Close the product object passed to Product.create
        });
        // Increase the uploaded counter after each successful save
        uploaded++;
      // Record database failures per row instead of stopping the upload
      } catch (rowError) {
        // Record why this CSV row could not be saved to MongoDB
        errors.push(`Row ${rowNumber}: ${rowError.message}`);
      // Close the per-row save catch block
      }
    // Close the loop over every CSV product row
    }

    // Return the uploaded count and skipped row errors to the upload page
    return NextResponse.json({ uploaded, errors }, { status: 201 });
  // Handle request and database failures with a JSON response
  } catch (error) {
    // Return a server error status with a readable error message
    return NextResponse.json({ error: error.message }, { status: 500 });
  // Close the catch block for the upload handler
  }
// Close the CSV upload POST handler function
}
