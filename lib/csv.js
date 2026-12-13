// Parse CSV text into product rows for the upload page
export function parseCsv(text) {
  // Remove a leading byte order mark saved by spreadsheet programs
  const cleaned = String(text || '').replace(/^\uFEFF/, '');
  // Store every parsed row including the header row
  const rows = [];
  // Build the current field character by character
  let field = '';
  // Build the current row field by field
  let row = [];
  // Track whether the parser is inside a quoted field
  let inQuotes = false;
  // Walk every character of the CSV text once
  for (let i = 0; i < cleaned.length; i++) {
    // Read the current character from the CSV text
    const char = cleaned[i];
    // Handle characters while inside a quoted field
    if (inQuotes) {
      // Close the quoted field or append an escaped quote character
      if (char === '"') {
        // Check whether the next character escapes this quote
        if (cleaned[i + 1] === '"') {
          // Append one literal quote for the doubled quote escape
          field += '"';
          // Skip the second quote character of the escape pair
          i++;
        // Close the quoted field when the quote is not escaped
        } else {
          // Mark the parser as outside the quoted field now
          inQuotes = false;
        }
      // Append every other character inside the quoted field
      } else {
        // Append the current character to the quoted field value
        field += char;
      }
    // Handle characters outside any quoted field
    } else if (char === '"' && field === '') {
      // Open a quoted field at the start of a field value
      inQuotes = true;
    // End the current field when a comma separator is found
    } else if (char === ',') {
      // Push the finished field into the current row
      row.push(field);
      // Reset the field builder for the next column
      field = '';
    // End the current row when a newline is found
    } else if (char === '\n') {
      // Push the last field of the row into the row array
      row.push(field);
      // Reset the field builder for the next row
      field = '';
      // Push the finished row into the parsed rows list
      rows.push(row);
      // Reset the row builder for the next line
      row = [];
    // Ignore carriage returns so CRLF files parse cleanly
    } else if (char !== '\r') {
      // Append the current character to the plain field value
      field += char;
    }
  // Close the character walking loop
  }
  // Push the final field when the file does not end with a newline
  if (field !== '' || row.length > 0) {
    // Push the last field of the final row into the row array
    row.push(field);
    // Push the final row into the parsed rows list
    rows.push(row);
  }
  // Drop blank lines so empty rows never reach the API
  const nonEmptyRows = rows.filter((cells) => cells.some((cell) => String(cell).trim() !== ''));
  // Stop with a clear error when the CSV has no rows at all
  if (nonEmptyRows.length === 0) {
    // Return a parse error for the upload page to display
    return { products: [], error: 'CSV file is empty' };
  }
  // Normalize header names for case-insensitive column matching
  const headers = nonEmptyRows[0].map((cell) => String(cell).trim().toLowerCase());
  // Find the name or title column index in the header row
  const nameIndex = headers.findIndex((header) => header === 'name' || header === 'title');
  // Find the price column index in the header row
  const priceIndex = headers.findIndex((header) => header === 'price');
  // Find the category column index in the header row
  const categoryIndex = headers.findIndex((header) => header === 'category');
  // Find the image column index in the header row
  const imageIndex = headers.findIndex((header) => header === 'image');
  // Find the stock column index in the header row
  const stockIndex = headers.findIndex((header) => header === 'stock');
  // Stop with a clear error when required columns are missing
  if (nameIndex === -1 || priceIndex === -1) {
    // Return a parse error naming the required columns
    return { products: [], error: 'CSV must have name and price columns' };
  }
  // Convert each data row into a product object for the upload API
  const products = nonEmptyRows.slice(1).map((cells, index) => ({
    // Keep the original CSV line number for error messages
    rowNumber: index + 2,
    // Read the product name from the name or title column
    name: String(cells[nameIndex] || '').trim(),
    // Read the raw price text for server-side validation
    price: String(cells[priceIndex] || '').trim(),
    // Read the category column when the CSV provides one
    category: categoryIndex === -1 ? '' : String(cells[categoryIndex] || '').trim(),
    // Read the image column when the CSV provides one
    image: imageIndex === -1 ? '' : String(cells[imageIndex] || '').trim(),
    // Read the stock column when the CSV provides one
    stock: stockIndex === -1 ? '' : String(cells[stockIndex] || '').trim(),
  // Close the mapped CSV product object
  }));
  // Return the parsed products with no parse error
  return { products, error: '' };
// Close the CSV parser function
}
