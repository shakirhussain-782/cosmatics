import Link from "next/link";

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

// Best selling products displayed on the home page
const bestProducts = [
  // Face Cream entry with its unsplash image
  { id: "p1", name: "Face Cream", price: 1200, image: "https://images.unsplash.com/photo-1556228720-195a672e8a03" },
  // Lipstick entry with its unsplash image
  { id: "p2", name: "Lipstick", price: 800, image: "https://images.unsplash.com/photo-1617229649830-3c949e1fabbe" },
  // Shampoo entry with its unsplash image
  { id: "p3", name: "Shampoo", price: 1500, image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e" },
  // Lotion entry with its unsplash image
  { id: "p4", name: "Lotion", price: 1000, image: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2" },
];

// Product card component reused for best selling products
function ProductCard({ product }: { product: { id: string; name: string; price: number; image: string } }) {
  // Card container with equal height, clean shadow, and hover zoom support
  return (
    // Card wrapper with relative positioning, equal height, and hover zoom support
    <div className="group relative bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden flex flex-col h-full">
      {/* Best Seller badge positioned at the top left of the card */}
      <span className="absolute top-3 left-3 z-10 bg-pink-600 text-white text-xs font-semibold px-2 py-1 rounded-full">Best Seller</span>
      {/* Product image spans full card width, is 220px tall, uses object-cover, with rounded top corners */}
      <img src={product.image} alt={product.name} className="w-full h-[220px] object-cover rounded-t-xl transition-transform duration-300 group-hover:scale-105" />
      {/* Product details container that fills the card height */}
      <div className="p-4 flex flex-col flex-1">
        {/* Product name */}
        <h3 className="font-semibold text-gray-900 text-center">{product.name}</h3>
        {/* Price displayed in Rupees */}
        <p className="text-pink-600 font-bold mt-1">Rs.{product.price}</p>
        {/* Add to Cart button in pink */}
        <button className="mt-auto px-4 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors">Add to Cart</button>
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
          <Button href="/products">Shop Now</Button>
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
              <p className="text-sm text-gray-500 mt-1">Lipstick, foundation, and more</p>
            </div>
            <div className="bg-pink-50 p-6 rounded-xl border border-pink-100 text-center hover:shadow-md transition-shadow cursor-pointer">
              <span className="text-2xl">🧴</span>
              <h3 className="font-semibold text-gray-900 mt-3">Skincare</h3>
              <p className="text-sm text-gray-500 mt-1">Creams, lotions, and serums</p>
            </div>
            <div className="bg-pink-50 p-6 rounded-xl border border-pink-100 text-center hover:shadow-md transition-shadow cursor-pointer">
              <span className="text-2xl">💇‍♀️</span>
              <h3 className="font-semibold text-gray-900 mt-3">Haircare</h3>
              <p className="text-sm text-gray-500 mt-1">Shampoo, conditioner, and oils</p>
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {bestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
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
