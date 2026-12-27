const paymentService = require('../services/payment.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const createOnlineOrder = asyncHandler(async (req, res) => {
  const order = await paymentService.createOnlinePaymentOrder({
    appointmentId: req.body.appointmentId,
  });
  return sendSuccess(res, 201, 'Online payment order created.', order);
});

const verifyOnlinePayment = asyncHandler(async (req, res) => {
  const payment = await paymentService.verifyOnlinePayment(req.body, req.user || null);
  return sendSuccess(res, 200, 'Payment verified and confirmed.', payment);
});

const handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const result = await paymentService.handleGatewayWebhook(req.rawBody || JSON.stringify(req.body), signature);
  return sendSuccess(res, 200, 'Webhook processed.', result);
});

const recordOfflinePayment = asyncHandler(async (req, res) => {
  const payment = await paymentService.recordOfflinePayment(req.body, req.user);
  return sendSuccess(res, 201, 'Payment recorded successfully.', payment);
});

const processRefund = asyncHandler(async (req, res) => {
  const refund = await paymentService.processRefund(
    { paymentId: req.params.id, ...req.body },
    req.user
  );
  return sendSuccess(res, 201, 'Refund processed successfully.', refund);
});

const listPayments = asyncHandler(async (req, res) => {
  const { status, method, page, limit } = req.query;
  const result = await paymentService.listPayments({
    status,
    method,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Payments fetched.', result.items, result.meta);
});

module.exports = {
  createOnlineOrder,
  verifyOnlinePayment,
  handleWebhook,
  recordOfflinePayment,
  processRefund,
  listPayments,
};
