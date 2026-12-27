const whatsappService = require('../services/whatsapp.service');
const { logAudit } = require('../services/audit.service');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');

const verifyWebhook = (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const result = whatsappService.verifyWebhookChallenge(mode, token, challenge);
  if (result.verified) {
    return res.status(200).send(result.challenge);
  }
  return res.status(403).json({ success: false, message: 'Webhook verification failed.' });
};

const receiveWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-hub-signature-256'];
  const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body));

  const isValid = whatsappService.verifyWebhookSignature(rawBody, signature);
  if (!isValid) {
    throw new AppError('Invalid WhatsApp webhook signature.', 401);
  }

  const entry = req.body?.entry?.[0];
  const change = entry?.changes?.[0]?.value;
  const messageCount = change?.messages?.length || 0;
  const statusCount = change?.statuses?.length || 0;

  await logAudit({
    actorType: 'WEBHOOK',
    action: 'WHATSAPP_WEBHOOK_RECEIVED',
    entityType: 'WhatsAppWebhook',
    newData: { messageCount, statusCount },
  });

  return sendSuccess(res, 200, 'WhatsApp webhook acknowledged.', { messageCount, statusCount });
});

const sendManualMessage = asyncHandler(async (req, res) => {
  const { to, message } = req.body;
  const result = await whatsappService.sendTextMessage({ to, message });
  if (!result.sent) {
    throw new AppError(result.error || 'Failed to send WhatsApp message.', 502);
  }
  return sendSuccess(res, 200, 'WhatsApp message sent.', result);
});

module.exports = { verifyWebhook, receiveWebhook, sendManualMessage };
