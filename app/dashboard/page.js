'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import LogoutButton from '../components/LogoutButton';
import BuyNowButton from '../components/BuyNowButton';
import CheckoutModal from '../components/CheckoutModal';
import OrderReceipt, { printReceiptArea } from '../components/OrderReceipt';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop';

const DEMO_PRODUCTS = [
  { id: 'demo1', title: 'Glow Face Cream', price: 24.99, category: 'Skincare', image: 'https://images.unsplash.com/photo-1617229649830-3c949e1fabbe?q=80&w=800&auto=format&fit=crop', demo: true },
  { id: 'demo2', title: 'Matte Lipstick', price: 14.99, category: 'Makeup', image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=800&auto=format&fit=crop', demo: true },
  { id: 'demo3', title: 'Herbal Shampoo', price: 18.5, category: 'Hair Care', image: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?q=80&w=800&auto=format&fit=crop', demo: true },
  { id: 'demo4', title: 'Silk Body Lotion', price: 19.99, category: 'Skincare', image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=800&auto=format&fit=crop', demo: true },
  { id: 'demo5', title: 'Rose Perfume', price: 39.99, category: 'Fragrance', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=800&auto=format&fit=crop', demo: true },
  { id: 'demo6', title: 'Vitamin C Serum', price: 29.99, category: 'Skincare', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop', demo: true },
  { id: 'demo7', title: 'Makeup Brush Set', price: 22.99, category: 'Makeup', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop', demo: true },
  { id: 'demo8', title: 'Hair Care Oil', price: 16.99, category: 'Hair Care', image: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?q=80&w=800&auto=format&fit=crop', demo: true },
];

const CATEGORIES = [
  { name: 'Skincare', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop' },
  { name: 'Makeup', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop' },
  { name: 'Hair Care', image: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?q=80&w=800&auto=format&fit=crop' },
  { name: 'Fragrance', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=800&auto=format&fit=crop' },
];

const FEATURES = [
  { icon: '🚚', title: 'Free Delivery', text: 'Free delivery on orders over $50' },
  { icon: '✨', title: 'Best Quality', text: 'Premium beauty products you can trust' },
  { icon: '↩️', title: 'Easy Returns', text: 'Easy returns within 14 days' },
];

export default function DashboardPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [userName, setUserName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const productsLoadedRef = useRef(false);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const response = await fetch('/api/products');
        if (!response.ok) {
          throw new Error('Failed to load products');
        }
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        const normalised = list.map((product) => ({
          ...product,
          id: product.id || product._id,
          title: product.title || product.name || '',
          image: product.image || product.frontImage || '',
          category: product.category || '',
        }));
        setProducts(normalised);
      } catch (err) {
        setProducts([]);
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const loadUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          return;
        }
        const data = await response.json();
        setUserName(data.user?.name || '');
      } catch {
        setUserName('');
      }
    };

    const loadOrders = () => {
      try {
        const savedOrders = localStorage.getItem('cosmatics_orders');
        setOrders(savedOrders ? JSON.parse(savedOrders) : []);
      } catch {
        setOrders([]);
      }
    };

    const loadCart = async () => {
      try {
        const savedCart = localStorage.getItem('cosmatics_cart');
        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);
          if (Array.isArray(parsedCart)) {
            setCart(parsedCart);
          }
        }
        if (localStorage.getItem('cosmatics_open_cart') === '1') {
          localStorage.removeItem('cosmatics_open_cart');
          setShowCart(true);
          setTimeout(() => document.getElementById('dashboard-cart')?.scrollIntoView({ behavior: 'smooth' }), 300);
        }
      } catch {
        setCart([]);
      }
    };

    if (!productsLoadedRef.current) {
      productsLoadedRef.current = true;
      loadProducts();
    }
    loadUser();
    loadCart();
    loadOrders();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('cosmatics_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage failures so shopping keeps working without persistence
    }
  }, [cart]);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    setShowCart(true);
    setShowOrders(false);
    setReceiptOrder(null);
    document.getElementById('dashboard-cart')?.scrollIntoView({ behavior: 'smooth' });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const getTotalItems = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  // Save a MongoDB-placed order into My Orders so its receipt can be shown again
  const handleOrderPlaced = (order) => {
    const updatedOrders = [order, ...orders];
    setOrders(updatedOrders);
    try {
      localStorage.setItem('cosmatics_orders', JSON.stringify(updatedOrders));
    } catch {
      // Ignore storage failures; the order is still saved in MongoDB
    }
  };

  const handleCategoryClick = (category) => {
    setSearchTerm(category);
    document.getElementById('featured-products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const isDemo = !loading && products.length === 0;
  const displayList = products.length ? products : DEMO_PRODUCTS;

  const filteredProducts = displayList.filter((product) => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return true;
    }
    return (product.title || '').toLowerCase().includes(query) || (product.category || '').toLowerCase().includes(query);
  });

  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-900 font-sans">
      <header className="bg-pink-600 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <Link href="/" className="text-xl font-bold shrink-0">Cosmetics</Link>
            <div className="flex-1 max-w-md hidden sm:block">
              <input
                type="text"
                placeholder="Search products"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 rounded-full text-gray-900 placeholder-gray-500 bg-pink-50 border border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-600"
              />
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button type="button" onClick={() => { setShowCart((prev) => !prev); setShowOrders(false); setReceiptOrder(null); document.getElementById('dashboard-cart')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-sm font-medium hover:text-pink-100">Cart ({getTotalItems()})</button>
              <button type="button" onClick={() => { setShowOrders((prev) => !prev); setShowCart(false); document.getElementById('dashboard-orders')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-sm font-medium hover:text-pink-100">My Orders</button>
              {userName && <span className="hidden sm:inline text-sm font-medium">{userName}</span>}
              <LogoutButton />
            </div>
          </div>
          <div className="sm:hidden pb-3">
            <input
              type="text"
              placeholder="Search products"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 rounded-full text-gray-900 placeholder-gray-500 bg-pink-50 border border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-600"
            />
          </div>
          <nav className="flex items-center gap-6 pb-3 text-sm font-medium overflow-x-auto">
            <Link href="/" className="hover:text-pink-100 whitespace-nowrap">Home</Link>
            <Link href="/shop" className="hover:text-pink-100 whitespace-nowrap">Shop</Link>
            <a href="#categories" className="hover:text-pink-100 whitespace-nowrap">Categories</a>
            <a href="#about" className="hover:text-pink-100 whitespace-nowrap">About</a>
            <a href="#contact" className="hover:text-pink-100 whitespace-nowrap">Contact</a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-gradient-to-r from-pink-100 to-pink-50 py-12 px-4">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-pink-600 mb-4">Welcome to Cosmatics</h1>
              <p className="text-lg text-gray-700 mb-8">Beauty products that care for your skin and hair.</p>
              <Link href="/shop" className="px-6 py-3 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors inline-block">Shop Now</Link>
            </div>
            <div>
              <img
                src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1200&auto=format&fit=crop"
                alt="Cosmetics"
                className="rounded shadow h-64 object-cover w-full"
                onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
              />
            </div>
          </div>
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="bg-white p-6 rounded-xl border border-pink-100 text-center shadow-sm">
                <span className="text-3xl">{feature.icon}</span>
                <h3 className="font-semibold text-gray-900 mt-3">{feature.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="categories" className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Categories</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {CATEGORIES.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => handleCategoryClick(category.name)}
                  className="relative rounded-xl overflow-hidden border border-pink-100 shadow-sm hover:shadow-md transition-shadow text-left"
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-44 object-cover"
                    onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-pink-600/80 text-white font-semibold text-center py-2">{category.name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="featured-products" className="py-12 px-4 bg-pink-50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Featured Products</h2>
            <p className="text-sm text-gray-500 mb-8">Hand-picked beauty favourites for you.</p>

            {loadError && (
              <div className="text-red-600 mb-4">Error: {loadError}</div>
            )}

            {loading && (
              <p className="text-center text-gray-500 py-10">Loading products...</p>
            )}

            {!loading && filteredProducts.length === 0 && (
              <p className="text-center text-gray-500 py-10">No products match your search</p>
            )}

            {!loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="relative bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-200 overflow-hidden flex flex-col">
                    {isDemo && (
                      <span className="absolute top-3 left-3 z-10 bg-pink-600 text-white text-xs font-semibold px-2 py-1 rounded-full">Demo</span>
                    )}
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-[220px] object-cover"
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                      />
                    ) : (
                      <div className="w-full h-[220px] bg-pink-50 flex items-center justify-center text-gray-400">No image</div>
                    )}
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="font-semibold text-gray-900">{product.title}</h3>
                      {product.category && <p className="text-sm text-gray-500 mt-1">{product.category}</p>}
                      <p className="text-pink-600 font-bold mt-2">${product.price}</p>
                      <div className="mt-auto pt-4 flex gap-2">
                        <button type="button" onClick={() => addToCart(product)} className="flex-1 px-3 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors text-center text-sm sm:text-base">Add to Cart</button>
                        <BuyNowButton product={product} onPlaced={handleOrderPlaced} onOrderDone={() => setCart((prev) => prev.filter((item) => item.id !== product.id))} className="flex-1 px-3 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors text-sm sm:text-base" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div id="dashboard-receipt">
            {receiptOrder && (
              <div className="mb-10">
                <OrderReceipt order={receiptOrder} />
                <div className="no-print flex flex-col sm:flex-row gap-3 mt-4 max-w-md mx-auto">
                  <button type="button" onClick={() => printReceiptArea()} className="flex-1 px-4 py-2 border-2 border-pink-600 text-pink-600 rounded-lg font-medium hover:bg-pink-50 transition-colors">Print Receipt</button>
                  <button type="button" onClick={() => { setReceiptOrder(null); setShowOrders(false); document.getElementById('featured-products')?.scrollIntoView({ behavior: 'smooth' }); }} className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors">Continue Shopping</button>
                </div>
              </div>
            )}
          </div>

          <div id="dashboard-cart">
              {showCart && (
                <section className="border-t-2 border-pink-100 pt-8 mt-12">
                  <h2 className="text-pink-600 text-xl font-bold mb-4">Cart ({getTotalItems()} items)</h2>
                  {cart.length === 0 ? (
                    <p className="text-gray-500">Cart is empty</p>
                  ) : (
                    <div className="mb-4 bg-white rounded-xl border border-pink-100 p-4">
                      {cart.map((item) => (
                        <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                          <div className="flex-1">
                            <strong>{item.title}</strong>
                            <br />
                            <small className="text-gray-500">${item.price} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</small>
                          </div>
                          <button type="button" onClick={() => removeFromCart(item.id)} className="px-3 py-1 bg-red-500 text-white rounded cursor-pointer text-sm">Remove</button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="text-lg font-bold mb-3">
                    <p>Total Items: {getTotalItems()}</p>
                    <p>Total Price: ${getTotalPrice().toFixed(2)}</p>
                  </div>
                  <button type="button" onClick={() => setCheckoutOpen(true)} disabled={cart.length === 0} className={`px-6 py-3 text-white rounded-lg font-medium ${cart.length === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-pink-600 hover:bg-pink-700'}`}>Checkout</button>
                </section>
              )}
            </div>

            <div id="dashboard-orders">
              {showOrders && (
                <section className="border-t-2 border-pink-100 pt-8 mt-12">
                  <h2 className="text-pink-600 text-xl font-bold mb-4">My Orders</h2>
                  {orders.length === 0 ? (
                    <p className="text-gray-500">No orders yet</p>
                  ) : (
                    <div>
                      {orders.map((order) => (
                <div key={order.id} className="border border-pink-100 bg-white rounded-xl p-4 mb-3">
                  <p className="text-sm text-gray-500 mb-2">{order.date}</p>
                  <button type="button" onClick={() => { setReceiptOrder(order); setTimeout(() => document.getElementById('dashboard-receipt')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="mb-2 px-3 py-1 bg-pink-600 text-white text-xs font-medium rounded-lg hover:bg-pink-700 transition-colors">View Receipt</button>
                  {order.items.map((item, index) => (
                            <p key={index} className="my-1">{item.title} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</p>
                          ))}
                          <p className="font-bold mt-2">Total: ${Number(order.total).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        </section>
      </main>

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        onClose={() => setCheckoutOpen(false)}
        onPlaced={handleOrderPlaced}
        onDone={() => {
          setCart([]);
          setCheckoutOpen(false);
        }}
      />

      <footer className="bg-pink-700 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
            <div id="about">
              <h4 className="font-bold mb-3">About</h4>
              <p className="text-pink-100 text-sm">Cosmetics is your one-stop shop for beauty and personal care products.</p>
            </div>
            <div>
              <h4 className="font-bold mb-3">Links</h4>
              <Link href="/" className="block text-pink-100 text-sm hover:text-white mt-1">Home</Link>
              <Link href="/shop" className="block text-pink-100 text-sm hover:text-white mt-1">Shop</Link>
              <a href="#categories" className="block text-pink-100 text-sm hover:text-white mt-1">Categories</a>
              <a href="#featured-products" className="block text-pink-100 text-sm hover:text-white mt-1">Featured Products</a>
            </div>
            <div id="contact">
              <h4 className="font-bold mb-3">Contact</h4>
              <p className="text-pink-100 text-sm">Phone: +1 234 567 890</p>
              <p className="text-pink-100 text-sm">Email: info@cosmatics.com</p>
            </div>
          </div>
          <div className="border-t border-pink-600 pt-6 text-center text-pink-100 text-sm">
            &copy; 2026 Cosmetics. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
