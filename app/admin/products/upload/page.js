'use client';

// Import React hooks for the CSV upload form state
import { useState } from 'react';

// Import the CSV parser that turns file text into product rows
import { parseCsv } from '../../../../lib/csv';

// Sample CSV template text downloaded from the sample button
const SAMPLE_CSV = `name,price,category,image,stock
Sample Product 1,999,Category 1,https://example.com/product1.jpg,10
Sample Product 2,1499,Category 2,https://example.com/product2.jpg,5
`;

// Main admin page component for uploading products from a CSV file
export default function CsvUploadPage() {
  // State: the CSV file selected by the admin in the browser
  const [file, setFile] = useState(null);
  // State: string for upload failures such as an unreadable file
  const [error, setError] = useState('');
  // State: string for the uploaded products success message
  const [success, setSuccess] = useState('');
  // State: list of skipped row messages returned by the upload API
  const [rowErrors, setRowErrors] = useState([]);
  // State: boolean to disable buttons while the upload is saving
  const [isUploading, setIsUploading] = useState(false);

  // Function to download the sample CSV template for the admin
  const downloadSampleCsv = () => {
    // Build a CSV blob from the sample template text in memory only
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    // Create a temporary download URL for the in-memory sample blob
    const url = URL.createObjectURL(blob);
    // Create a temporary anchor element to trigger the browser download
    const link = document.createElement('a');
    // Point the temporary anchor at the sample CSV download URL
    link.href = url;
    // Name the downloaded file sample-products.csv for the admin
    link.download = 'sample-products.csv';
    // Click the temporary anchor so the sample file downloads
    link.click();
    // Release the temporary download URL after the click
    URL.revokeObjectURL(url);
  // Close the sample CSV download function
  };

  // Function to store the selected file and clear previous results
  const handleFileChange = (e) => {
    // Store the first selected CSV file from the file input
    setFile(e.target.files?.[0] || null);
    // Clear any previous upload error when a new file is chosen
    setError('');
    // Clear any previous success message when a new file is chosen
    setSuccess('');
    // Clear any previous skipped row errors for the new file
    setRowErrors([]);
  // Close the file selection handler function
  };

  // Function to read the CSV file and save its rows through the upload API
  const handleUpload = async (e) => {
    // Prevent the browser form reload on submit
    e.preventDefault();
    // Clear any previous upload error before submitting again
    setError('');
    // Clear any previous success message before submitting again
    setSuccess('');
    // Clear any previous skipped row errors before submitting again
    setRowErrors([]);
    // Stop when no CSV file was selected by the admin
    if (!file) {
      // Show guidance asking the admin to select a CSV file first
      setError('Please select a CSV file first');
      // Exit the submit handler after showing the file guidance
      return;
    }
    // Start uploading so the buttons show the saving state
    setIsUploading(true);
    // Start the upload inside a try block so failures show on the page
    try {
      // Read the selected CSV file text in the browser only
      const text = await file.text();
      // Parse the CSV text into product rows with line numbers
      const parsed = parseCsv(text);
      // Stop and show the problem when the CSV cannot be parsed
      if (parsed.error) {
        // Show the parser error such as a missing required column
        setError(parsed.error);
        // Exit the submit handler after showing the parser error
        return;
      }
      // Send the parsed rows to the MongoDB CSV upload API
      const response = await fetch('/api/products/upload', {
        // Send the parsed CSV rows as a POST request
        method: 'POST',
        // Declare that the request body is JSON
        headers: { 'Content-Type': 'application/json' },
        // Send only parsed product rows (never the CSV file itself)
        body: JSON.stringify({ products: parsed.products }),
      // Close the fetch options passed to the upload API
      });
      // Read the parsed API response body before checking its status
      const data = await response.json().catch(() => ({}));
      // Stop and show the API error when the upload did not run
      if (!response.ok) {
        // Show the API error on the page for the admin
        setError(data.error || 'Upload failed');
        // Exit the submit handler after showing the upload error
        return;
      }
      // Show the exact uploaded count returned by the upload API
      setSuccess(`${data.uploaded} Products Uploaded Successfully`);
      // Store skipped row errors returned by the upload API
      setRowErrors(Array.isArray(data.errors) ? data.errors : []);
    // Handle file reading and network failures on the page
    } catch (err) {
      // Show the upload failure message on the page
      setError(err.message || 'Upload failed');
    // Finish the uploading state after success or failure
    } finally {
      // Stop the uploading indicator after the request finishes
      setIsUploading(false);
    // Close the finally block for the upload request
    }
  // Close the CSV upload submit handler function
  };

  // Render the admin CSV upload page with sample download and upload form
  return (
    <div style={{ padding: '40px 20px', fontFamily: 'Arial, sans-serif', maxWidth: '700px', margin: '0 auto' }}>
      {/* Admin CSV upload page title required by the feature */}
      <h1 style={{ textAlign: 'center' }}>Upload Products via CSV</h1>

      {/* Sample download section shown before the upload form */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        {/* Button that downloads the sample CSV template file */}
        <button type="button" onClick={downloadSampleCsv} style={{ padding: '10px 18px', backgroundColor: 'white', color: '#e91e63', border: '1px solid #e91e63', borderRadius: '4px', cursor: 'pointer', fontSize: '15px' }}>Sample CSV Download</button>
      {/* Close the sample download section container */}
      </div>

      {/* Upload error message such as a missing CSV column */}
      {error && (
        <div style={{ color: 'red', marginBottom: '12px', textAlign: 'center' }}>{error}</div>
      )}

      {/* Upload success message with the saved products count */}
      {success && (
        <div style={{ color: 'green', marginBottom: '12px', textAlign: 'center', fontWeight: 'bold' }}>{success}</div>
      )}

      {/* Skipped row errors returned for rows missing name or price */}
      {rowErrors.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          {rowErrors.map((rowError, index) => (
            // One skipped row message per CSV row that was not saved
            <p key={index} style={{ color: 'red', margin: '4px 0', textAlign: 'center' }}>{rowError}</p>
          // Close the skipped row error messages list
          ))}
        {/* Close the skipped rows container */}
        </div>
      )}

      {/* CSV upload form that reads the file and posts its rows */}
      <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
        {/* File field label for selecting a CSV file */}
        <label style={{ fontWeight: 'bold' }}>Choose CSV file:</label>
        {/* File input that accepts CSV files from the admin computer */}
        <input type="file" name="csvFile" accept=".csv" onChange={handleFileChange} style={{ padding: '8px', fontSize: '15px' }} />
        {/* Submit button that uploads the selected CSV rows to MongoDB */}
        <button type="submit" disabled={isUploading || !file} style={{ padding: '12px 28px', backgroundColor: isUploading || !file ? '#999' : '#e91e63', color: 'white', border: 'none', borderRadius: '4px', cursor: isUploading || !file ? 'not-allowed' : 'pointer', fontSize: '16px' }}>{isUploading ? 'Uploading...' : 'Upload'}</button>
      {/* Close the CSV upload form */}
      </form>

      {/* Link to the products page so the admin can see uploaded products */}
      <p style={{ textAlign: 'center', marginTop: '20px' }}><a href="/products" style={{ color: '#e91e63' }}>View Products</a></p>
    {/* Close the CSV upload page container */}
    </div>
  // Close the CSV upload page return statement
  );
// Close the CSV upload page component
}
