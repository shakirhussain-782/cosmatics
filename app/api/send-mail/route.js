import { NextResponse } from 'next/server';
import { hasAdminRole, verifyAuthToken } from '../../../lib/auth';
import { sendEmail } from '../../../lib/mailer';

export async function POST(request) {
  const user = verifyAuthToken(request.cookies.get('auth_token')?.value);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!hasAdminRole(user)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const adminEmail = process.env.EMAIL_USER;
  if (!adminEmail || !process.env.EMAIL_PASS) {
    return NextResponse.json({ error: 'Email configuration is missing' }, { status: 503 });
  }

  try {
    await sendEmail({
      to: adminEmail,
      subject: 'Email Notification Test - Mushtaq Cosmetic Store',
      html: '<p>Your Mushtaq Cosmetic Store email notifications are configured correctly.</p>',
    });
    return NextResponse.json({ message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Failed to send email notification test:', error);
    return NextResponse.json({ error: 'Failed to send test email' }, { status: 500 });
  }
}
