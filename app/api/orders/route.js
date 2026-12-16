import { after, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { hasAdminRole, verifyAuthToken } from '../../../lib/auth';
import { sendEmail } from '../../../lib/mailer';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function orderItemsHtml(items) {
  return items.map((item) => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eee;overflow-wrap:anywhere">${escapeHtml(item.name)}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;overflow-wrap:anywhere">${item.quantity}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;overflow-wrap:anywhere">$${item.price.toFixed(2)}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;overflow-wrap:anywhere">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `).join('');
}

function orderEmailHtml(title, order, includeCustomerEmail = false) {
  const date = new Date(order.createdAt).toLocaleString();
  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#222;line-height:1.5">
      <h1 style="color:#be185d">${title}</h1>
      <p><strong>Order ID:</strong> ${escapeHtml(order._id)}</p>
      <p><strong>Date:</strong> ${escapeHtml(date)}</p>
      <p><strong>Customer Name:</strong> ${escapeHtml(order.customerName)}</p>
      <p><strong>Customer Phone:</strong> ${escapeHtml(order.phone)}</p>
      ${includeCustomerEmail ? `<p><strong>Customer Email:</strong> ${escapeHtml(order.customerEmail)}</p>` : ''}
      <p><strong>Address:</strong> ${escapeHtml(order.address)}</p>
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;text-align:left;font-size:13px">
        <thead>
          <tr>
            <th style="padding:8px 4px;border-bottom:2px solid #ddd;overflow-wrap:anywhere">Product Name</th>
            <th style="padding:8px 4px;border-bottom:2px solid #ddd;overflow-wrap:anywhere">Quantity</th>
            <th style="padding:8px 4px;border-bottom:2px solid #ddd;overflow-wrap:anywhere">Price</th>
            <th style="padding:8px 4px;border-bottom:2px solid #ddd;overflow-wrap:anywhere">Total</th>
          </tr>
        </thead>
        <tbody>${orderItemsHtml(order.items)}</tbody>
      </table>
      <p style="font-size:18px"><strong>Total Amount: $${order.totalAmount.toFixed(2)}</strong></p>
      <p><strong>Payment Method:</strong> ${escapeHtml(order.paymentMethod)}</p>
    </div>
  `;
}

function sendOrderEmails(order) {
  const jobs = [
    {
      label: 'customer',
      to: order.customerEmail,
      subject: 'Your Order is Confirmed - Mushtaq Cosmetic Store',
      html: `<p>Thank you for your order! Your order is confirmed.</p>${orderEmailHtml('Order Confirmed', order)}`,
    },
    {
      label: 'admin',
      to: process.env.EMAIL_USER,
      subject: 'New Order Received - Mushtaq Cosmetic Store',
      html: orderEmailHtml('New Order Alert', order, true),
    },
  ];

  return Promise.allSettled(jobs.map((job) => sendEmail(job))).then((results) => {
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.error(`Failed to send ${jobs[index].label} order email for ${order._id}:`, result.reason);
      }
    });
  });
}

// Keep payment method names consistent (Cash click = JazzCash / Easypaisa)
function normalizePaymentMethod(value) {
  const text = String(value || '').trim();
  const key = text.toLowerCase().replace(/[^a-z]/g, '');
  if (key === 'jazzcash') return 'JazzCash';
  if (key === 'easypaisa') return 'Easypaisa';
  if (key === 'cash') return 'Cash';
  if (key === 'cod' || key === 'cashondelivery') return 'Cash on Delivery';
  return text || 'Cash on Delivery';
}

// Save a guest checkout order in MongoDB. This is intentionally public:
// customers check out without any account. Customer details are required,
// and the total is recomputed on the server.
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const customerName = String(body.customerName || body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const customerEmail = String(body.customerEmail || body.email || '').trim().toLowerCase();
    const address = String(body.address || '').trim();
    const paymentMethod = normalizePaymentMethod(body.paymentMethod);

    if (!customerName || !phone || !customerEmail || !address) {
      return NextResponse.json({ error: 'Please fill all fields' }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    if (phone.replace(/\D/g, '').length !== 11) {
      return NextResponse.json({ error: 'Please enter a valid 11-digit phone number' }, { status: 400 });
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items = rawItems
      .map((item) => ({
        productId: String(item.productId || item.id || ''),
        name: String(item.name || item.title || '').trim(),
        price: Number(item.price),
        quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
      }))
      .filter((item) => item.name && Number.isFinite(item.price) && item.price >= 0);

    if (items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const totalAmount = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;

    await connectDB();
    const order = await Order.create({ customerName, phone, customerEmail, address, paymentMethod, items, totalAmount });
    after(() => sendOrderEmails(order));

    const saved = order.toObject();
    return NextResponse.json(
      {
        message: 'Order placed successfully',
        order: { ...saved, id: saved._id.toString(), total: saved.totalAmount },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// List saved orders for the admin panel. Admin session required.
export async function GET(request) {
  const user = verifyAuthToken(request.cookies.get('auth_token')?.value);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!hasAdminRole(user)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    await connectDB();
    const orders = await Order.find({}).sort({ createdAt: -1 }).lean();
    const data = orders.map((order) => ({
      ...order,
      id: order._id.toString(),
      total: order.totalAmount,
      items: (order.items || []).map((item) => ({ ...item, title: item.name })),
    }));
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
