const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../config/logger');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
  return transporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
  const mailer = getTransporter();
  if (!mailer) {
    logger.warn('SMTP credentials not configured; email not dispatched.', { subject });
    return { sent: false, error: 'SMTP credentials are not configured.' };
  }

  try {
    const info = await mailer.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html: html || undefined,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    logger.error('Failed to send email', { subject, error: err.message });
    return { sent: false, error: err.message };
  }
};

const sendPasswordResetEmail = async ({ to, fullName, resetToken }) => {
  const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;
  return sendEmail({
    to,
    subject: 'PK Hair Salon — Password Reset Request',
    text: `Hi ${fullName},\n\nYou requested a password reset. Use the link below (valid for ${env.passwordResetExpiresMinutes} minutes):\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    html: `<p>Hi ${fullName},</p><p>You requested a password reset. Click <a href="${resetUrl}">here</a> to reset your password (valid for ${env.passwordResetExpiresMinutes} minutes).</p>`,
  });
};

module.exports = { sendEmail, sendPasswordResetEmail };
