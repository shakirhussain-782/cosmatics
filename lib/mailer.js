import nodemailer from 'nodemailer';

let transporter;

function getTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    throw new Error('EMAIL_USER and EMAIL_PASS must be configured');
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  return transporter;
}

export async function verifyTransporter() {
  const verified = await getTransporter().verify();
  console.log('Nodemailer transporter.verify() result:', verified);
  return verified;
}

export async function sendEmail({ to, subject, html, text }) {
  const user = process.env.EMAIL_USER;
  if (!user) {
    throw new Error('EMAIL_USER must be configured');
  }

  return getTransporter().sendMail({
    from: `"Cosmatics" <${user}>`,
    to,
    subject,
    html,
    ...(text ? { text } : {}),
  });
}
