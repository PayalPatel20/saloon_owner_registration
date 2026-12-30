const nodemailer = require("nodemailer");
require("dotenv").config();

let transporter;
const bookingBaseUrl = (
  process.env.BOOKING_APP_URL || "http://localhost:3000"
).replace(/\/+$/, "");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

async function sendRegistrationConfirmation(registration, slug) {
  if (!slug) {
    throw new Error("A tenant slug is required to create the salon booking link.");
  }

  const bookingUrl = `${bookingBaseUrl}/business/${encodeURIComponent(slug)}`;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  const missingSettings = [];
  if (!host) missingSettings.push("SMTP_HOST");
  if (!user) missingSettings.push("SMTP_USER");
  if (!pass) missingSettings.push("SMTP_PASS");
  if (!from) missingSettings.push("SMTP_FROM or SMTP_USER");
  if (missingSettings.length > 0) {
    throw new Error(
      `Missing SMTP settings in backend/.env: ${missingSettings.join(", ")}.`,
    );
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid port number in backend/.env.");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE
        ? process.env.SMTP_SECURE === "true"
        : port === 465,
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      auth: { user, pass },
    });
  }

  const ownerName = escapeHtml(registration.owner_name);
  const salonName = escapeHtml(registration.salon_name);
  const email = escapeHtml(registration.email);

  return transporter.sendMail({
    from,
    to: registration.email,
    subject: "Thank you for registering with Clever Bees",
    text: `Thank you for registering!

Hello ${registration.owner_name},

Thank you for submitting your salon registration request. We have successfully received your application.

Registration Summary
Salon Name: ${registration.salon_name}
Owner Name: ${registration.owner_name}
Email: ${registration.email}

Salon booking link: ${bookingUrl}

Our team will review your application and contact you regarding the next steps.

Thank you for choosing us!

Regards,
Clever Bees Team`,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#202938">
      <h2>Thank you for registering!</h2>
      <p>Hello ${ownerName},</p>
      <p>Thank you for submitting your salon registration request. We have successfully received your application.</p>
      <h3>Registration Summary</h3>
      <p><strong>Salon Name:</strong> ${salonName}<br>
      <strong>Owner Name:</strong> ${ownerName}<br>
      <strong>Email:</strong> ${email}</p>
      <p><strong>Salon booking link:</strong> <a href="${escapeHtml(bookingUrl)}">${escapeHtml(bookingUrl)}</a></p>
      <p>Our team will review your application and contact you regarding the next steps.</p>
      <p>Thank you for choosing us!</p>
      <p>Regards,<br><strong>Clever Bees Team</strong></p>
    </div>`,
  });
}

module.exports = { sendRegistrationConfirmation };
