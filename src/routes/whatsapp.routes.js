const express = require('express');
const whatsappController = require('../controllers/whatsapp.controller');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');

const router = express.Router();

// Meta WhatsApp Business Cloud API Webhooks
router.get('/webhook', whatsappController.verifyWebhook);
router.post('/webhook', whatsappController.receiveWebhook);

// Admin manual WhatsApp message trigger
router.post(
  '/send',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST'),
  whatsappController.sendManualMessage
);

module.exports = router;
