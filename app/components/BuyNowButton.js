'use client';

import { useMemo, useState } from 'react';
import CheckoutModal from './CheckoutModal';

// Buy Now button: opens the checkout popup for this single product instead
// of placing an order directly. The shared cart entry for the product is
// cleared once the receipt is printed or closed.
export default function BuyNowButton({ product, className, onOrderDone, onPlaced }) {
  const [open, setOpen] = useState(false);

  const item = useMemo(
    () => ({
      id: product.id || product._id || '',
      title: product.title || product.name || '',
      name: product.title || product.name || '',
      price: Number(product.price || 0),
      quantity: Math.max(1, parseInt(product.quantity, 10) || 1),
    }),
    [product]
  );

  const handleDone = () => {
    try {
      const savedCart = localStorage.getItem('cosmatics_cart');
      if (savedCart) {
        const cart = JSON.parse(savedCart);
        if (Array.isArray(cart)) {
          localStorage.setItem('cosmatics_cart', JSON.stringify(cart.filter((cartItem) => cartItem.id !== item.id)));
        }
      }
    } catch {
      // Ignore storage failures; the parent page still clears its own cart
    }
    onOrderDone?.();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className || 'px-4 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors'}
      >
        Buy Now
      </button>
      <CheckoutModal open={open} items={open ? [item] : []} onClose={() => setOpen(false)} onDone={handleDone} onPlaced={onPlaced} />
    </>
  );
}
