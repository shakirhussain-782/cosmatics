'use client';

// Import the Next.js router so adding from the home page can open the order screen
import { useRouter } from 'next/navigation';

// Pink Add to Cart button that saves the product into the shared browser cart
export default function AddToCartButton({ product, className }) {
  // Router used to send the customer to the client home order screen after adding
  const router = useRouter();

  // Save this product into the shared cart and open the order screen on the client home
  const handleAddToCart = () => {
    // Start saving inside a try block so navigation still happens after storage failures
    try {
      // Read the cart already saved by the dashboard and shop pages
      const savedCart = localStorage.getItem('cosmatics_cart');
      // Parse the saved cart or start with an empty list when nothing is saved yet
      const existingCart = savedCart ? JSON.parse(savedCart) : [];
      // Guard against saved data that is not a cart array
      const cart = Array.isArray(existingCart) ? existingCart : [];
      // Check whether this product is already in the shared cart
      const existingItem = cart.find((item) => item.id === product.id);
      // Increase quantity when the product is already there, otherwise add it with quantity one
      const nextCart = existingItem ? cart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)) : [...cart, { ...product, quantity: 1 }];
      // Save the updated shared cart so the client home order screen can read it
      localStorage.setItem('cosmatics_cart', JSON.stringify(nextCart));
      // Flag the client home page to open its order screen as soon as it loads
      localStorage.setItem('cosmatics_open_cart', '1');
    // Ignore storage failures and still open the order screen for the customer
    } catch {
      // Keep going to the client home even when local storage is unavailable
    // Close the catch block for saving the shared cart
    }
    // Send the customer to the client home where the order screen opens
    router.push('/dashboard');
  // Close the add to cart click handler function
  };

  // Render the same pink button style already used on the home product cards
  return <button type="button" onClick={handleAddToCart} className={className || "mt-auto px-4 py-2 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors"}>Add to Cart</button>;
// Close the Add to Cart button component
}
