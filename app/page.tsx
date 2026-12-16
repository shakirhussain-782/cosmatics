import Link from "next/link";
// Import Suspense so the MongoDB product section can stream in after loading
import { Suspense } from "react";
// Defer the live MongoDB product query until the request reaches the server
import { io } from "next/cache";
// Import connection so the user bar waits for a real request at runtime
import { connection } from "next/server";
// Import cookies so the home navbar can read the signed-in session
import { cookies } from "next/headers";
// Import the token verifier that checks the login session cookie
import { verifyAuthToken } from "../lib/auth";
// Import the client logout button that clears the session cookie
import LogoutButton from "./components/LogoutButton";
// Import the working Add to Cart button that saves into the shared browser cart
import AddToCartButton from "./components/AddToCartButton";
// Import the Buy Now button that opens the checkout popup for one product
import BuyNowButton from "./components/BuyNowButton";
// Import the MongoDB connection helper so products load directly in this server component
import connectDB from "../lib/mongodb";
// Import the Product model so saved products can be read from MongoDB on the server
import Product from "../models/Product";

// Navigation links pointing to all shop pages
const navLinks = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Inventory", href: "/inventory" },
  { name: "Dashboard", href: "/dashboard" },
  { name: "Customers", href: "/customers" },
  { name: "Orders", href: "/orders" },
  { name: "Reports", href: "/reports" },
];

// Load the newest saved products from MongoDB for the home page section
async function BestSellingProducts() {
  await io();

  // Start with an empty list so no default products are ever shown
  let bestProducts: { id: string; name: string; price: number; oldPrice?: number; image: string; category: string }[] = [];
  // Read products from MongoDB so database errors show the empty state
  try {
    // Connect to MongoDB directly because server components cannot fetch relative API URLs
    await connectDB();
    // Read the newest saved products straight from the cosmatics2 database
    const products = await Product.find({}).sort({ createdAt: -1 }).lean();
    // Convert database products into the card shape used by this page
    bestProducts = (Array.isArray(products) ? products : []).map((product: { _id?: unknown; id?: string; title?: string; name?: string; price?: number; oldPrice?: number; image?: string; frontImage?: string; category?: string }) => ({
      // Use the plain id or MongoDB _id value as the React list key
      id: String(product.id || product._id || ""),
      // Use the saved title or fall back to the saved name
      name: String(product.title || product.name || ""),
      // Use the saved price entered by the admin
      price: Number(product.price || 0),
      // Use the saved old price when the admin entered one
      oldPrice: product.oldPrice ? Number(product.oldPrice) : undefined,
      // Use the saved image or fall back to the saved front image
      image: String(product.image || product.frontImage || ""),
      // Use the saved category or an empty string when none was entered
      category: String(product.category || ""),
    // Close the database product card object mapping
    }));
  // Show the empty state instead of default products when MongoDB cannot be read
  } catch {
    // Keep the empty product list when the database is unavailable
    bestProducts = [];
  // Close the catch block for the database product read
  }

  // Show the same empty message used by the catalogue when the database is empty
  if (bestProducts.length === 0) {
    // Return the empty message instead of any default product cards
    return <p className="text-center text-gray-500 col-span-full">No products found, please add new product</p>;
  }

  // Render the saved API products in the same grid as before
  return (
    // Grid layout for the saved API product cards
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {/* One card per saved API product */}
      {bestProducts.map((product) => (
        // Reuse the existing product card design for each saved product
        <ProductCard key={product.id} product={product} />
      // Close the saved products mapping
      ))}
    {/* Close the saved products grid */}
    </div>
  // Close the return statement for saved products
  );
// Close the best selling products component
}

// Show the signed-in user name and logout button in the home navbar
async function UserBar() {
  // Wait for a real request so the session cookie is read at runtime
  await connection();
  // Read the auth token cookie set by the signin API
  const token = (await cookies()).get("auth_token")?.value;
  // Verify the session token before trusting its user name
  const user = verifyAuthToken(token);
  // Hide the user bar when there is no valid signed-in session
  if (!user) {
    // Render nothing for signed-out visitors in the navbar
    return null;
  }
  // Render the user name and logout button for signed-in users
  return (
    // Signed-in user bar with name and logout action on the right
    <div className="flex items-center gap-3">
      {/* Signed-in user name read from the verified session token */}
      <span className="text-sm font-medium text-gray-700">{user.name}</span>
      {/* Logout button that clears the session and returns to signin */}
      <LogoutButton />
    {/* Close the signed-in user bar container */}
    </div>
  // Close the user bar return statement
  );
// Close the user bar component
}

// Product card component reused for best selling products
function ProductCard({ product }: { product: { id: string; name: string; price: number; oldPrice?: number; image: string; category: string } }) {
  // Card container with equal height, clean shadow, and hover zoom support
  return (
    // Card wrapper with relative positioning, equal height, and hover zoom support
    <div className="relative bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-200 overflow-hidden flex flex-col h-full">
      {/* Best Seller badge positioned at the top left of the card */}
      <span className="absolute top-3 left-3 z-10 bg-pink-600 text-white text-xs font-semibold px-2 py-1 rounded-full">Best Seller</span>
      {/* Saved product image when the admin entered an image URL */}
      {product.image ? (
        // Product image spans full card width, is 220px tall, uses object-cover, with rounded top corners
        <img src={product.image} alt={product.name} className="w-full h-[220px] object-cover rounded-t-xl" />
      ) : (
        // Placeholder box shown when a saved product has no image URL
        <div className="w-full h-[220px] bg-pink-50 flex items-center justify-center text-gray-400 rounded-t-xl">No image</div>
      )}
      {/* Product details container that fills the card height */}
      <div className="p-4 flex flex-col flex-1">
        {/* Product name */}
        <h3 className="font-semibold text-gray-900 text-center">{product.name}</h3>
        {/* Original price shown as crossed out when a discount exists */}
        {product.oldPrice && product.oldPrice > product.price && (
          <p className="text-gray-400 text-xs line-through mt-1 text-center">Rs.{product.oldPrice}</p>
        )}
        {/* Price displayed in Rupees */}
        <p className="text-pink-600 font-bold mt-1">Rs.{product.price}</p>
        {/* Product category shown below the price */}
        {product.category && (
          <p className="text-gray-500 text-xs mt-1 text-center">{product.category}</p>
        )}
        {/* Add to Cart and Buy Now actions (Buy Now opens the checkout popup) */}
        <div className="mt-auto flex gap-2 pt-3">
          <AddToCartButton product={{ id: product.id, title: product.name, price: product.price }} className="flex-1 px-3 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors text-sm sm:text-base" />
          <BuyNowButton product={{ id: product.id, title: product.name, price: product.price }} className="flex-1 px-3 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors text-sm sm:text-base" />
        </div>
      </div>
    </div>
  );
}

// Reusable button component with pink theme
function Button({ children, href }: { children: React.ReactNode; href: string }) {
  return (
    <a href={href} className="px-6 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors inline-block">
      {children}
    </a>
  );
}

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-900 font-sans">

      {/* Navbar - top navigation with logo and links to all pages */}
      <nav className="bg-pink-50 border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-pink-600">Cosmatics</span>
            </div>
            <div className="hidden md:flex space-x-8">
              {navLinks.map((link) => (
                <Link key={link.name} href={link.href} className="text-sm font-medium text-gray-600 hover:text-pink-600 transition-colors">
                  {link.name}
                </Link>
              ))}
            </div>
            {/* Signed-in user name and logout streamed into the home navbar */}
            <Suspense fallback={null}>
              {/* User bar that reads the verified login session */}
              <UserBar />
            {/* Close the Suspense boundary around the user bar */}
            </Suspense>
            <div className="md:hidden">
              <button className="text-gray-600">☰</button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero section with shop name, tagline, and Shop Now button */}
      <section className="bg-pink-100 py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-pink-700 mb-4">Welcome to Cosmatics</h1>
          <p className="text-lg text-gray-700 mb-8">Beauty products that care for your skin and hair.</p>
          <Button href="/shop">Shop Now</Button>
        </div>
      </section>

      {/* Categories section: Makeup, Skincare, Haircare */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-pink-50 p-6 rounded-xl border border-pink-100 text-center hover:shadow-md transition-shadow cursor-pointer">
              <span className="text-2xl">💄</span>
              <h3 className="font-semibold text-gray-900 mt-3">Makeup</h3>
              <p className="text-sm text-gray-500 mt-1">Explore makeup essentials</p>
            </div>
            <div className="bg-pink-50 p-6 rounded-xl border border-pink-100 text-center hover:shadow-md transition-shadow cursor-pointer">
              <span className="text-2xl">🧴</span>
              <h3 className="font-semibold text-gray-900 mt-3">Skincare</h3>
              <p className="text-sm text-gray-500 mt-1">Explore skincare essentials</p>
            </div>
            <div className="bg-pink-50 p-6 rounded-xl border border-pink-100 text-center hover:shadow-md transition-shadow cursor-pointer">
              <span className="text-2xl">💇‍♀️</span>
              <h3 className="font-semibold text-gray-900 mt-3">Haircare</h3>
              <p className="text-sm text-gray-500 mt-1">Explore haircare essentials</p>
            </div>
          </div>
        </div>
      </section>

      {/* Best selling products section */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Best Selling Products</h2>
            <Button href="/products">View All</Button>
          </div>
          {/* Saved MongoDB products streamed into the same best selling section */}
          <Suspense fallback={<p className="text-center text-gray-500">Loading products...</p>}>
            {/* MongoDB products section that waits for a real request */}
            <BestSellingProducts />
          {/* Close the Suspense boundary around the MongoDB products */}
          </Suspense>
        </div>
      </section>

      {/* Footer with shop timing and contact */}
      <footer className="bg-gray-900 text-white mt-auto py-8 px-4 border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
            <div>
              <h4 className="text-pink-400 font-bold mb-3">Cosmatics</h4>
              <p className="text-gray-400 text-sm">Your one-stop shop for beauty and personal care products.</p>
            </div>
            <div>
              <h4 className="text-gray-300 font-bold mb-3">Shop Timing</h4>
              <p className="text-gray-400 text-sm">Mon - Sat: 10:00 AM - 8:00 PM</p>
              <p className="text-gray-400 text-sm">Sunday: 11:00 AM - 6:00 PM</p>
            </div>
            <div>
              <h4 className="text-gray-300 font-bold mb-3">Contact</h4>
              <p className="text-gray-400 text-sm">Phone: +1 234 567 890</p>
              <p className="text-gray-400 text-sm">Email: info@cosmatics.com</p>
            </div>
            <div>
              <h4 className="text-gray-300 font-bold mb-3">Quick Links</h4>
              {navLinks.map((link) => (
                <Link key={link.name} href={link.href} className="block text-gray-400 text-sm hover:text-pink-400 mt-1 transition-colors">
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center text-gray-500 text-sm">
            &copy; 2026 Cosmatics Shop. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}
