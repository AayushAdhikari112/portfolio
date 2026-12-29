// Emails you when someone uses the contact form. Does nothing until SMTP is set up in .env.
const nodemailer = require('nodemailer');

const configured = () => Boolean(process.env.SMTP_HOST);

function transport() {
  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 15000,
  });
}

// The message is already saved, so a failed email is only logged.
async function notify(message, fallbackTo) {
  const to = process.env.NOTIFY_EMAIL || fallbackTo;
  if (!configured() || !to) return;
  try {
    await transport().sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER || to,
      to,
      replyTo: { name: message.name, address: message.email },
      subject: `Portfolio message from ${message.name}`,
      text: `${message.message}\n\nFrom: ${message.name} <${message.email}>`,
    });
  } catch (err) {
    console.error('Email alert failed:', err.message);
  }
}

module.exports = { configured, notify };
