const nodemailer = require('nodemailer');

const BRAND_NAME = 'TravelBook';
const SUPPORT_EMAIL = process.env.ADMIN_EMAIL || process.env.SMTP_USER || 'support@travelbook.com';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

function baseLayout(content) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${BRAND_NAME}</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #f4f4f5; color: #18181b; line-height: 1.6; }
    .wrapper { max-width: 560px; margin: 0 auto; padding: 24px; }
    .card { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); overflow: hidden; }
    .header { background: linear-gradient(135deg, #1d9bf0 0%, #0d7ab8 100%); color: #fff; padding: 28px 24px; text-align: center; }
    .header h1 { margin: 0; font-size: 1.5rem; font-weight: 700; }
    .logo-placeholder { width: 56px; height: 56px; background: rgba(255,255,255,0.2); border-radius: 12px; margin: 0 auto 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .body { padding: 24px; }
    .footer { padding: 16px 24px; background: #f4f4f5; font-size: 0.85rem; color: #71717a; text-align: center; }
    .btn { display: inline-block; padding: 10px 20px; background: #1d9bf0; color: #fff !important; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 8px; }
    .muted { color: #71717a; font-size: 0.9rem; }
    ul { padding-left: 1.25rem; }
    li { margin-bottom: 0.35rem; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      ${content}
      <div class="footer">&copy; ${new Date().getFullYear()} ${BRAND_NAME}. All rights reserved.</div>
    </div>
  </div>
</body>
</html>`;
}

async function sendWelcomeEmail({ to, name }) {
  const transport = getTransporter();
  const content = `
    <div class="header">
      <div class="logo-placeholder">✈</div>
      <h1>${BRAND_NAME}</h1>
    </div>
    <div class="body">
      <h2 style="margin-top:0">Welcome to ${BRAND_NAME} – Your Journey Starts Here</h2>
      <p>Hi ${name},</p>
      <p>Thank you for signing up. We're excited to have you on board. Verify your email with the OTP we sent to get started and explore our travel packages.</p>
      <p>Happy travels!</p>
      <p class="muted">The ${BRAND_NAME} Team</p>
    </div>`;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: `Welcome to ${BRAND_NAME} – Your Journey Starts Here`,
    html: baseLayout(content),
  });
}

async function sendOtpEmail({ to, otp, name }) {
  const transport = getTransporter();
  const content = `
    <div class="header">
      <div class="logo-placeholder">✈</div>
      <h1>${BRAND_NAME}</h1>
    </div>
    <div class="body">
      <h2 style="margin-top:0">Verify your email</h2>
      <p>Hi ${name},</p>
      <p>Your verification code is:</p>
      <p style="font-size:1.5rem; font-weight:700; letter-spacing:4px; margin:16px 0">${otp}</p>
      <p class="muted">This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>
    </div>`;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: `Your ${BRAND_NAME} verification code`,
    html: baseLayout(content),
  });
}

async function sendBookingConfirmationToCustomer({ to, packageName, bookingReference, travelDate, totalPeople, supportContact }) {
  const contact = supportContact || SUPPORT_EMAIL;
  const transport = getTransporter();
  const content = `
    <div class="header">
      <div class="logo-placeholder">✈</div>
      <h1>${BRAND_NAME}</h1>
    </div>
    <div class="body">
      <h2 style="margin-top:0">Booking Confirmation</h2>
      <p>Thank you for your booking. Here are your details:</p>
      <ul>
        <li><strong>Booking Reference:</strong> ${bookingReference}</li>
        <li><strong>Package:</strong> ${packageName}</li>
        <li><strong>Travel Date:</strong> ${travelDate}</li>
        <li><strong>Total People:</strong> ${totalPeople}</li>
      </ul>
      <p><strong>Need help?</strong> Contact us at <a href="mailto:${contact}">${contact}</a></p>
      <p class="muted">We look forward to serving you.</p>
    </div>`;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: `Booking Confirmation – ${packageName}`,
    html: baseLayout(content),
  });
}

async function sendTripCompletedEmail({ to, name, packageName, bookingReference }) {
  const transport = getTransporter();
  const content = `
    <div class="header">
      <div class="logo-placeholder">✈</div>
      <h1>${BRAND_NAME}</h1>
    </div>
    <div class="body">
      <h2 style="margin-top:0">Your Trip Completed Successfully – We Hope You Enjoyed It!</h2>
      <p>Hi ${name},</p>
      <p>Your trip <strong>${packageName}</strong> (Ref: ${bookingReference}) is now complete. We hope you had a wonderful experience.</p>
      <p>Your feedback helps us improve. We'd love to hear from you – reply to this email or contact our support team.</p>
      <a href="mailto:${SUPPORT_EMAIL}?subject=Review: ${bookingReference}" class="btn">Share your experience</a>
      <p class="muted" style="margin-top:16px">Thank you for travelling with ${BRAND_NAME}.</p>
    </div>`;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: 'Your Trip Completed Successfully – We Hope You Enjoyed It!',
    html: baseLayout(content),
  });
}

async function sendNewBookingAlertToAdmin({ customerName, phone, packageName, travelDate, totalPeople, bookingReference }) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;
  if (!adminEmail) return;
  const transport = getTransporter();
  const html = `
    <h2>New Booking Alert</h2>
    <ul>
      <li><strong>Customer:</strong> ${customerName}</li>
      <li><strong>Phone:</strong> ${phone || 'N/A'}</li>
      <li><strong>Package:</strong> ${packageName}</li>
      <li><strong>Travel Date:</strong> ${travelDate}</li>
      <li><strong>Total People:</strong> ${totalPeople}</li>
      <li><strong>Booking Reference:</strong> ${bookingReference}</li>
    </ul>
  `;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to: adminEmail,
    subject: 'New Booking Alert',
    html,
  });
}

module.exports = {
  sendWelcomeEmail,
  sendOtpEmail,
  sendBookingConfirmationToCustomer,
  sendNewBookingAlertToAdmin,
  sendTripCompletedEmail,
};
