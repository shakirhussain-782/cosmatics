'use client';

// Printable order receipt. Accepts orders saved in MongoDB as well as the
// older browser-saved order shape, and normalises both for display.
function normalizeOrder(order) {
  const items = (order?.items || []).map((item) => ({
    title: item.title || item.name || 'Product',
    price: Number(item.price || 0),
    quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
  }));
  const total = Number(order?.total ?? order?.totalAmount ?? 0);
  return {
    id: order?.id || order?._id || '',
    date: order?.date || (order?.createdAt ? new Date(order.createdAt).toLocaleString() : ''),
    customerName: order?.customerName || order?.customer || '',
    phone: order?.phone || '',
    customerEmail: order?.customerEmail || '',
    address: order?.address || '',
    paymentMethod: order?.paymentMethod || 'Cash on Delivery',
    items,
    total,
  };
}

// Plain-text version of the receipt used by the Download Receipt button.
export function receiptToText(order) {
  const o = normalizeOrder(order);
  const lines = [
    'Cosmatics',
    'Order Receipt',
    '------------------------',
    `Order ID: ${o.id}`,
    `Date: ${o.date}`,
    `Customer Name: ${o.customerName}`,
    `Phone Number: ${o.phone}`,
    ...(o.customerEmail ? [`Customer Email: ${o.customerEmail}`] : []),
    `Address: ${o.address}`,
    '------------------------',
    ...o.items.map((item) => `${item.title} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`),
    '------------------------',
    `Total Amount: $${o.total.toFixed(2)}`,
    `Payment Method: ${o.paymentMethod}`,
    '',
    'Thank you for shopping with Cosmatics!',
  ];
  return lines.join('\n');
}

// Print only the receipt area (see the @media print rules in globals.css).
export function printReceiptArea() {
  document.documentElement.classList.add('receipt-printing');
  window.print();
  setTimeout(() => document.documentElement.classList.remove('receipt-printing'), 1000);
}

export default function OrderReceipt({ order }) {
  const o = normalizeOrder(order);

  return (
    <div
      id="receipt-print-area"
      className="w-full max-w-md mx-auto bg-white border-2 border-dashed border-pink-300 rounded-xl p-4 sm:p-6 shadow-sm text-gray-900"
    >
      <h2 className="text-center text-pink-600 text-xl sm:text-2xl font-bold">Cosmatics</h2>
      <p className="text-center font-semibold mt-1">Order Receipt</p>

      <div className="text-sm text-gray-700 mt-4 space-y-1.5 break-words">
        <p className="flex flex-wrap justify-between gap-2"><span className="text-gray-500">Order ID:</span><span className="font-medium text-right">{o.id}</span></p>
        <p className="flex flex-wrap justify-between gap-2"><span className="text-gray-500">Date:</span><span className="font-medium text-right">{o.date}</span></p>
        <p className="flex flex-wrap justify-between gap-2"><span className="text-gray-500">Customer Name:</span><span className="font-medium text-right">{o.customerName}</span></p>
        <p className="flex flex-wrap justify-between gap-2"><span className="text-gray-500">Phone Number:</span><span className="font-medium text-right">{o.phone}</span></p>
        {o.customerEmail && <p className="flex flex-wrap justify-between gap-2"><span className="text-gray-500">Customer Email:</span><span className="font-medium text-right break-all">{o.customerEmail}</span></p>}
        <p className="flex flex-wrap justify-between gap-2"><span className="text-gray-500">Address:</span><span className="font-medium text-right">{o.address}</span></p>
        <p className="flex flex-wrap justify-between gap-2"><span className="text-gray-500">Payment Method:</span><span className="font-medium text-right">{o.paymentMethod}</span></p>
      </div>

      <div className="border-t border-dashed border-gray-300 my-4" />

      <div className="space-y-2 text-sm">
        {o.items.map((item, index) => (
          <div key={index} className="flex flex-wrap justify-between gap-2">
            <span>{item.title} <span className="text-gray-500">x {item.quantity}</span> <span className="text-gray-500">({item.price.toFixed(2)} each)</span></span>
            <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-dashed border-gray-300 my-4" />

      <p className="flex flex-wrap justify-between gap-2 font-bold text-pink-600 text-base sm:text-lg">
        <span>Total Amount:</span><span>${o.total.toFixed(2)}</span>
      </p>
      <p className="text-center text-xs text-gray-500 mt-4">Thank you for shopping with Cosmatics!</p>
    </div>
  );
}
