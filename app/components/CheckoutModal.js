'use client';

import { useEffect, useRef, useState } from 'react';
import OrderReceipt, { printReceiptArea, receiptToText } from './OrderReceipt';

// Checkout popup shared by Buy Now buttons and cart checkout buttons.
// Step 1 collects customer details with an order summary; Confirm Order
// saves the order in MongoDB. Step 2 shows the receipt with print/download.
export default function CheckoutModal({ open, items = [], onClose, onDone, onPlaced, initialCustomerName = '' }) {
  const [step, setStep] = useState('form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [cashMethod, setCashMethod] = useState('JazzCash');
  const [quantities, setQuantities] = useState({});
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [prevOpen, setPrevOpen] = useState(false);
  const finishedRef = useRef(false);

  // Reset the form whenever the popup transitions from closed to open
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setStep('form');
      setName(initialCustomerName || '');
      setPhone('');
      setEmail('');
      setAddress('');
      setPaymentMethod('cod');
      setCashMethod('JazzCash');
      setError('');
      setPlacing(false);
      setPlacedOrder(null);
      const initialQuantities = {};
      items.forEach((item) => {
        initialQuantities[item.id] = Math.max(1, parseInt(item.quantity, 10) || 1);
      });
      setQuantities(initialQuantities);
    }
  }

  // Allow the finish action again the next time the popup opens
  useEffect(() => {
    if (open) {
      finishedRef.current = false;
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const lines = items.map((item) => ({
    id: item.id,
    title: item.title || item.name || 'Product',
    price: Number(item.price || 0),
    quantity: Math.max(1, quantities[item.id] ?? item.quantity ?? 1),
  }));
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  // Cash on Delivery stays as-is; selecting Cash means paying via JazzCash/Easypaisa
  const effectivePaymentMethod = paymentMethod === 'cash' ? cashMethod : 'Cash on Delivery';

  // Finish after the receipt is printed or closed: clear the cart upstream
  const finish = () => {
    if (finishedRef.current) {
      return;
    }
    finishedRef.current = true;
    document.documentElement.classList.remove('receipt-printing');
    onDone?.();
    onClose?.();
  };

  const handleBackdropClick = () => {
    if (step === 'receipt') {
      finish();
    } else {
      onClose?.();
    }
  };

  const changeQuantity = (id, delta) => {
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, (prev[id] ?? 1) + delta) }));
  };

  const handleConfirmOrder = async () => {
    console.log("ORDER BUTTON CLICKED");
    setError('');

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Please fill all fields');
      return;
    }
    if (phone.replace(/\D/g, '').length !== 11) {
      setError('Please enter a valid 11-digit phone number');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address');
      return;
    }
    if (lines.length === 0) {
      setError('Cart is empty');
      return;
    }

    setPlacing(true);
    try {
      console.log("SAVING ORDER TO API");
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          phone: phone.trim(),
          customerEmail: email.trim(),
          address: address.trim(),
          paymentMethod: effectivePaymentMethod,
          items: lines.map((line) => ({ productId: line.id, name: line.title, price: line.price, quantity: line.quantity })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || 'Failed to place order. Please try again.');
        return;
      }

      const saved = data.order || {};
      const order = {
        id: saved.id || saved._id || '',
        date: saved.createdAt ? new Date(saved.createdAt).toLocaleString() : new Date().toLocaleString(),
        customerName: saved.customerName || name.trim(),
        phone: saved.phone || phone.trim(),
        customerEmail: saved.customerEmail || email.trim(),
        address: saved.address || address.trim(),
        paymentMethod: saved.paymentMethod || effectivePaymentMethod,
        items: (saved.items || lines).map((item) => ({
          title: item.title || item.name || 'Product',
          price: Number(item.price || 0),
          quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
        })),
        total: Number(saved.total ?? saved.totalAmount ?? total),
      };
      setPlacedOrder(order);
      onPlaced?.(order);
      setStep('receipt');
    } catch {
      setError('Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  const handlePrint = () => {
    printReceiptArea();
    // Clear the cart once printing finishes (or the dialog is dismissed)
    const onAfterPrint = () => finish();
    window.addEventListener('afterprint', onAfterPrint, { once: true });
    setTimeout(() => {
      window.removeEventListener('afterprint', onAfterPrint);
      finish();
    }, 1000);
  };

  const handleDownload = () => {
    if (!placedOrder) {
      return;
    }
    const blob = new Blob([receiptToText(placedOrder)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${placedOrder.id || 'order'}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    'w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-600';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
      onClick={handleBackdropClick}
    >
      <div
        className="w-full sm:max-w-lg max-h-[94dvh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-xl p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {step === 'form' ? (
          <>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">Checkout</h2>
                <p className="text-sm text-gray-500">Enter your details to place the order</p>
              </div>
              <button type="button" onClick={() => onClose?.()} aria-label="Close checkout" className="px-2 py-1 text-gray-500 hover:text-gray-900 text-xl leading-none">
                ×
              </button>
            </div>

            {error && (
              <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmOrder();
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="checkout-name" className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
                <input
                  id="checkout-name"
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError(''); }}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value); setError(''); }}
                  placeholder="11-digit mobile number"
                  autoComplete="tel"
                  required
                  className={inputClass}
                />
                <p className="text-xs text-gray-400 mt-1">Enter an 11-digit mobile number, e.g. 03001234567</p>
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-sm font-medium text-gray-700 mb-1">Customer Email *</label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                <textarea
                  id="checkout-address"
                  value={address}
                  onChange={(e) => { setAddress(e.target.value); setError(''); }}
                  placeholder="Enter your full address"
                  autoComplete="street-address"
                  rows={3}
                  required
                  className={inputClass}
                />
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-gray-700 mb-2">Payment Method *</legend>
                <div className="space-y-2">
                  <label
                    className={`flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer text-sm sm:text-base ${
                      paymentMethod === 'cod' ? 'border-pink-600 bg-pink-50 text-gray-900' : 'border-gray-300 text-gray-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-pink-600"
                    />
                    Cash on Delivery
                  </label>
                  <label
                    className={`flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer text-sm sm:text-base ${
                      paymentMethod === 'cash' ? 'border-pink-600 bg-pink-50 text-gray-900' : 'border-gray-300 text-gray-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                      className="accent-pink-600"
                    />
                    Cash
                  </label>

                  {paymentMethod === 'cash' && (
                    <div className="ml-4 sm:ml-6 space-y-2 border-l-2 border-pink-200 pl-3 sm:pl-4 py-1">
                      <p className="text-sm font-medium text-gray-700">Pay with JazzCash or Easypaisa:</p>
                      {['JazzCash', 'Easypaisa'].map((method) => (
                        <label
                          key={method}
                          className={`flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer text-sm sm:text-base ${
                            cashMethod === method ? 'border-pink-600 bg-pink-50 text-gray-900' : 'border-gray-300 text-gray-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="cashMethod"
                            value={method}
                            checked={cashMethod === method}
                            onChange={() => setCashMethod(method)}
                            className="accent-pink-600"
                          />
                          {method}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </fieldset>

              <div className="border border-gray-200 rounded-xl p-3 sm:p-4 bg-gray-50">
                <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
                <div className="space-y-3">
                  {lines.map((line) => (
                    <div key={line.id} className="flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{line.title}</p>
                        <p className="text-xs text-gray-500">${line.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" onClick={() => changeQuantity(line.id, -1)} aria-label={`Decrease quantity of ${line.title}`} className="w-8 h-8 rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-100">
                          −
                        </button>
                        <span className="text-sm font-medium w-6 text-center">{line.quantity}</span>
                        <button type="button" onClick={() => changeQuantity(line.id, 1)} aria-label={`Increase quantity of ${line.title}`} className="w-8 h-8 rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-100">
                          +
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-gray-900 w-20 text-right shrink-0">${(line.price * line.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-200 mt-3 pt-3 flex justify-between gap-2 font-bold text-gray-900">
                  <span>Total Price</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
                <button type="button" onClick={() => onClose?.()} className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={placing || lines.length === 0}
                  className="flex-1 px-4 py-3 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {placing ? 'Placing order...' : 'Confirm Order'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div>
            <div className="text-center mb-4">
              <p className="text-lg sm:text-xl font-bold text-green-700">Order Placed Successfully</p>
              <p className="text-sm text-gray-500 mt-1">Order ID: {placedOrder?.id}</p>
            </div>
            <OrderReceipt order={placedOrder} />
            <div className="no-print flex flex-col sm:flex-row gap-2 mt-5">
              <button type="button" onClick={handlePrint} className="flex-1 px-4 py-3 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors">
                Print Receipt
              </button>
              <button type="button" onClick={handleDownload} className="flex-1 px-4 py-3 border border-pink-600 text-pink-600 rounded-lg font-medium hover:bg-pink-50 transition-colors">
                Download Receipt
              </button>
              <button type="button" onClick={finish} className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
