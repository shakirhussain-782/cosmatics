'use client';

import { useEffect, useRef, useState } from 'react';
import BuyNowButton from '../components/BuyNowButton';
import CheckoutModal from '../components/CheckoutModal';

// Stable product card: static image, title, price and buttons. No flip,
// rotate or hover zoom animations — only a light shadow on hover.
function ProductCard({ product, onAddToCart, onBuyNowDone }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-lg transition-shadow p-4 flex flex-col h-full">
      {product.frontImage ? (
        <img src={product.frontImage} alt={product.title} className="w-full h-[180px] object-contain mb-3" />
      ) : (
        <div className="w-full h-[180px] bg-pink-50 flex items-center justify-center text-gray-400 mb-3 rounded">No image</div>
      )}
      <h3 className="text-base font-semibold text-gray-900 min-h-[40px]">{product.title}</h3>
      {product.description ? (
        <p className="text-sm text-gray-600 mt-1 line-clamp-3">{product.description}</p>
      ) : null}
      <p className="text-green-700 font-bold text-lg mt-2 mb-1">${product.price}</p>
      {product.category && <p className="text-[13px] text-gray-500 mb-2">{product.category}</p>}
      <div className="mt-auto flex gap-2 pt-2">
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          className="flex-1 px-3 py-2.5 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition-colors text-[15px]"
        >
          Add to Cart
        </button>
        <BuyNowButton
          product={product}
          onOrderDone={onBuyNowDone}
          className="flex-1 px-3 py-2.5 bg-pink-600 text-white rounded font-medium hover:bg-pink-700 transition-colors text-[15px]"
        />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const loadedRef = useRef(false);

  // Load saved products from MongoDB only once when the catalogue mounts
  useEffect(() => {
    if (loadedRef.current) {
      return;
    }
    loadedRef.current = true;

    const loadProducts = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const response = await fetch('/api/products');
        if (!response.ok) {
          throw new Error('Failed to load products from MongoDB');
        }
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        const normalised = list.map((product) => ({
          ...product,
          id: product.id || product._id,
          title: product.title || product.name || '',
          frontImage: product.frontImage || product.image || '',
          backImage: product.backImage || product.frontImage || product.image || '',
          description: product.description || '',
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

    loadProducts();
  }, []);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const getTotalItems = () => cart.reduce((sum, item) => sum + item.quantity, 0);
  const getTotalPrice = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const filteredProducts = products.filter((product) =>
    (product.title || product.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 sm:py-8 font-sans">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Product Catalogue</h1>

      {loadError && <div className="text-red-600 mb-4">Error: {loadError}</div>}

      {loading && <p className="text-center text-gray-500 py-6">Loading products...</p>}

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search products by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2.5 rounded-full text-gray-900 placeholder-gray-500 bg-pink-50 border border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-600 text-sm sm:text-base"
        />
      </div>

      <section className="mb-10">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">Products ({filteredProducts.length})</h2>

        {!loading && products.length === 0 && (
          <p className="text-center text-gray-500 py-6">No products found, please add new product</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={addToCart} onBuyNowDone={() => setCart([])} />
          ))}
        </div>

        {filteredProducts.length === 0 && products.length > 0 && (
          <p className="text-center text-gray-500 mt-4">No products found matching &quot;{searchTerm}&quot;</p>
        )}
      </section>

      <section className="border-t-2 border-gray-200 pt-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">Cart / Invoice</h2>

        {cart.length === 0 ? (
          <p className="text-gray-500 mb-4">Cart is empty</p>
        ) : (
          <div className="mb-4">
            {cart.map((item) => (
              <div key={item.id} className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 py-3 border-b border-gray-200">
                <div className="flex-1 min-w-0">
                  <strong className="text-gray-900">{item.title || item.name}</strong>
                  <br />
                  <small className="text-gray-500">${item.price} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</small>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="px-3 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="text-base sm:text-lg font-bold text-gray-900">
          <p>Total Items: {getTotalItems()}</p>
          <p>Total Price: ${getTotalPrice().toFixed(2)}</p>
        </div>

        <button
          type="button"
          onClick={() => setCheckoutOpen(true)}
          disabled={cart.length === 0}
          className={`mt-4 px-6 py-3 text-white rounded-lg font-medium transition-colors ${
            cart.length === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-pink-600 hover:bg-pink-700'
          }`}
        >
          Checkout
        </button>
      </section>

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        onClose={() => setCheckoutOpen(false)}
        onDone={() => {
          setCart([]);
          setCheckoutOpen(false);
        }}
      />
    </div>
  );
}
