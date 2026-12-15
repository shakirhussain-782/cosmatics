import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { hasAdminRole, verifyAuthToken } from '../../../lib/auth';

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
// customers check out without any account. Name, an 11-digit phone number
// and address are required, and the total is recomputed on the server.
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const customerName = String(body.customerName || body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();
    const paymentMethod = normalizePaymentMethod(body.paymentMethod);

    if (!customerName || !phone || !address) {
      return NextResponse.json({ error: 'Please fill all fields' }, { status: 400 });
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
    const order = await Order.create({ customerName, phone, address, paymentMethod, items, totalAmount });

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
