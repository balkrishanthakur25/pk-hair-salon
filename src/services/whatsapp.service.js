const env = require('../config/env');
const logger = require('../config/logger');
const { verifyHmacSha256 } = require('../utils/crypto');

const normalizePhone = (phone) => {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

const verifyWebhookChallenge = (mode, token, challenge) => {
  if (mode === 'subscribe' && token && token === env.whatsapp.webhookVerifyToken) {
    return { verified: true, challenge };
  }
  return { verified: false };
};

const verifyWebhookSignature = (rawBody, signatureHeader) => {
  if (!env.whatsapp.appSecret) {
    logger.warn('WHATSAPP_APP_SECRET is not configured; cannot verify webhook signature.');
    return false;
  }
  return verifyHmacSha256(rawBody, signatureHeader, env.whatsapp.appSecret, 'sha256=');
};

const sendTextMessage = async ({ to, message }) => {
  if (!env.whatsapp.accessToken || !env.whatsapp.phoneNumberId) {
    logger.warn('WhatsApp Cloud API credentials not configured; message not dispatched.');
    return {
      sent: false,
      error: 'WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID) are not configured.',
    };
  }

  const url = `https://graph.facebook.com/${env.whatsapp.apiVersion}/${env.whatsapp.phoneNumberId}/messages`;
  const recipient = normalizePhone(to);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.whatsapp.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipient,
        type: 'text',
        text: { preview_url: false, body: message },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      const errMsg = data?.error?.message || `HTTP ${response.status}`;
      logger.error('WhatsApp Cloud API error', { to: recipient, error: errMsg });
      return { sent: false, error: errMsg };
    }

    const messageId = data?.messages?.[0]?.id || null;
    return { sent: true, messageId };
  } catch (err) {
    logger.error('WhatsApp Cloud API network error', { error: err.message });
    return { sent: false, error: err.message };
  }
};

const sendTemplateMessage = async ({ to, templateName, languageCode = 'en', components = [] }) => {
  if (!env.whatsapp.accessToken || !env.whatsapp.phoneNumberId) {
    return {
      sent: false,
      error: 'WhatsApp Cloud API credentials are not configured.',
    };
  }

  const url = `https://graph.facebook.com/${env.whatsapp.apiVersion}/${env.whatsapp.phoneNumberId}/messages`;
  const recipient = normalizePhone(to);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.whatsapp.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: templateName,
          language: { code: languageCode },
          components,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return { sent: false, error: data?.error?.message || `HTTP ${response.status}` };
    }
    return { sent: true, messageId: data?.messages?.[0]?.id || null };
  } catch (err) {
    return { sent: false, error: err.message };
  }
};

module.exports = {
  normalizePhone,
  verifyWebhookChallenge,
  verifyWebhookSignature,
  sendTextMessage,
  sendTemplateMessage,
};
