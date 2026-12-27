const express = require('express');
const paymentController = require('../controllers/payment.controller');
const validate = require('../middleware/validate');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');
const {
  createOnlineOrderSchema,
  recordOfflinePaymentSchema,
  verifyOnlinePaymentSchema,
  processRefundSchema,
} = require('../validators/schemas');

const router = express.Router();

/**
 * @openapi
 * /payments/online/order:
 *   post:
 *     tags: [Payments]
 *     summary: Create a Razorpay order for an unpaid appointment
 *     security: []
 *     responses:
 *       201: { description: Order created }
 */
router.post('/online/order', optionalAuth, validate(createOnlineOrderSchema), paymentController.createOnlineOrder);

/**
 * @openapi
 * /payments/online/verify:
 *   post:
 *     tags: [Payments]
 *     summary: Cryptographically verify Razorpay payment signature server-side before marking PAID
 *     security: []
 *     responses:
 *       200: { description: Payment verified }
 *       400: { description: Invalid signature }
 */
router.post('/online/verify', optionalAuth, validate(verifyOnlinePaymentSchema), paymentController.verifyOnlinePayment);

/**
 * @openapi
 * /payments/webhook:
 *   post:
 *     tags: [Payments]
 *     summary: Idempotent Razorpay webhook receiver (verifies X-Razorpay-Signature on rawBody)
 *     security: []
 */
router.post('/webhook', paymentController.handleWebhook);

// Admin / Desk payment management
router.post(
  '/offline',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST'),
  validate(recordOfflinePaymentSchema),
  paymentController.recordOfflinePayment
);
router.post(
  '/:id/refund',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER'),
  validate(processRefundSchema),
  paymentController.processRefund
);
router.get('/', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST'), paymentController.listPayments);

module.exports = router;
