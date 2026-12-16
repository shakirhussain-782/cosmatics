import { after, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { hasAdminRole, verifyAuthToken } from '../../../lib/auth';
import { sendEmail, verifyTransporter } from '../../../lib/mailer';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function formatOrderDate(value) {
  return value ? new Date(value).toLocaleString() : new Date().toLocaleString();
}

function orderItemsHtml(items) {
  return items.map((item) => `
    <tr>
      <td style="padding:8px 4px;border-bottom:1px dashed #e5e7eb;overflow-wrap:anywhere">${escapeHtml(item.name)} (${item.quantity} x $${item.price.toFixed(2)})</td>
      <td style="padding:8px 4px;border-bottom:1px dashed #e5e7eb;text-align:right;white-space:nowrap"><strong>$${(item.price * item.quantity).toFixed(2)}</strong></td>
    </tr>
  `).join('');
}

function orderReceiptEmailHtml(order) {
  const orderId = String(order.id || order._id || '');
  const date = formatOrderDate(order.createdAt);
  const items = Array.isArray(order.items) ? order.items : [];
  const totalAmount = Number(order.totalAmount ?? 0);

  return `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;background:#ffffff;border:2px dashed #f9a8d4;border-radius:12px;padding:24px;color:#111827;line-height:1.5">
      <h2 style="text-align:center;color:#db2777;margin:0 0 4px;font-size:24px">Cosmatics</h2>
      <p style="text-align:center;font-weight:600;margin:0 0 16px">Order Receipt</p>

      <div style="font-size:14px;color:#374151">
        <p style="margin:6px 0"><strong>Order ID:</strong> ${escapeHtml(orderId)}</p>
        <p style="margin:6px 0"><strong>Date:</strong> ${escapeHtml(date)}</p>
        <p style="margin:6px 0"><strong>Customer Name:</strong> ${escapeHtml(order.customerName)}</p>
        <p style="margin:6px 0"><strong>Phone Number:</strong> ${escapeHtml(order.phone)}</p>
        <p style="margin:6px 0"><strong>Customer Email:</strong> ${escapeHtml(order.customerEmail)}</p>
        <p style="margin:6px 0"><strong>Address:</strong> ${escapeHtml(order.address)}</p>
        <p style="margin:6px 0"><strong>Payment Method:</strong> ${escapeHtml(order.paymentMethod)}</p>
      </div>

      <hr style="border:none;border-top:1px dashed #d1d5db;margin:16px 0" />

      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tbody>${orderItemsHtml(items)}</tbody>
      </table>

      <hr style="border:none;border-top:1px dashed #d1d5db;margin:16px 0" />

      <p style="font-size:18px;font-weight:700;color:#db2777;margin:0">
        Total Amount: $${totalAmount.toFixed(2)}
      </p>
      <p style="text-align:center;font-size:12px;color:#6b7280;margin:16px 0 0">Thank you for shopping with Cosmatics!</p>
    </div>
  `;
}

function orderReceiptEmailText(order) {
  const orderId = String(order.id || order._id || '');
  const date = formatOrderDate(order.createdAt);
  const items = Array.isArray(order.items) ? order.items : [];
  const totalAmount = Number(order.totalAmount ?? 0);

  return [
    'Cosmatics',
    'Order Receipt',
    '------------------------',
    `Order ID: ${orderId}`,
    `Date: ${date}`,
    `Customer Name: ${order.customerName}`,
    `Phone Number: ${order.phone}`,
    `Customer Email: ${order.customerEmail}`,
    `Address: ${order.address}`,
    `Payment Method: ${order.paymentMethod}`,
    '------------------------',
    ...items.map((item) => `${item.name} x ${item.quantity} ($${item.price.toFixed(2)} each) = $${(item.price * item.quantity).toFixed(2)}`),
    '------------------------',
    `Total Amount: $${totalAmount.toFixed(2)}`,
    '',
    'Thank you for shopping with Cosmatics!',
  ].join('\n');
}

function logEmailError(error) {
  console.error('EMAIL ERROR:', error);
  if (Array.isArray(error?.errors) && error.errors.length > 0) {
    console.error(
      'EMAIL ERROR DETAILS:',
      error.errors.map((err) => `${err.code || 'ERR'}: ${err.message}`).join(' | ')
    );
  }
}

async function sendOrderEmails(order) {
  const orderId = String(order.id || order._id || '');
  const customerEmail = order.customerEmail;
  const adminEmail = process.env.EMAIL_USER;
  const html = orderReceiptEmailHtml(order);
  const text = orderReceiptEmailText(order);

  try {
    await verifyTransporter();
  } catch (error) {
    logEmailError(error);
  }

  const jobs = [
    {
      label: 'Customer',
      to: customerEmail,
      subject: `Your Cosmatics Order Confirmed - Order ID: ${orderId}`,
      html,
      text,
    },
    {
      label: 'Admin',
      to: adminEmail,
      subject: `New Order Received - Order ID: ${orderId}`,
      html,
      text,
    },
  ];

  console.log('CALLING SEND EMAIL NOW, Customer Email:', customerEmail);
  console.log('Sending Customer Email to:', customerEmail);
  console.log('Sending Admin Email to:', adminEmail);

  await Promise.all(
    jobs.map(async (job) => {
      try {
        const info = await sendEmail({
          to: job.to,
          subject: job.subject,
          html: job.html,
          text: job.text,
        });
        console.log(`${job.label} Email sent successfully:`, info.messageId, info.response);
      } catch (error) {
        logEmailError(error);
      }
    })
  );
  console.log('EMAIL FUNCTION FINISHED');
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
  console.log('API HIT - ORDER RECEIVED');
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
