process.env.NODE_ENV = 'test';
process.env.RAZORPAY_KEY_SECRET = 'test_rzp_secret_key';
process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';

const crypto = require('crypto');
const AppError = require('../src/utils/AppError');

const mockTx = {
  payment: { update: jest.fn(), create: jest.fn(), aggregate: jest.fn() },
  appointment: { update: jest.fn() },
  refundRecord: { create: jest.fn() },
  processedWebhookEvent: { create: jest.fn() },
};

const mockPrisma = {
  ...mockTx,
  payment: {
    findUnique: jest.fn(),
    update: jest.fn(),
    create: jest.fn(),
  },
  appointment: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  processedWebhookEvent: {
    findUnique: jest.fn(),
  },
  auditLog: { create: jest.fn().mockResolvedValue({}) },
  notification: { create: jest.fn().mockResolvedValue({ id: 'n1' }), update: jest.fn() },
  $transaction: jest.fn((cb) => cb(mockTx)),
};

jest.mock('../src/config/database', () => mockPrisma);
const paymentService = require('../src/services/payment.service');

describe('Payment Verification & Security', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('verifyOnlinePayment marks payment PAID only with valid HMAC-SHA256 signature', async () => {
    const orderId = 'order_PK123';
    const paymentId = 'pay_PK999';
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    mockPrisma.payment.findUnique.mockResolvedValue({
      id: 'payment-1',
      appointmentId: 'appt-1',
      status: 'PENDING',
      gatewayOrderId: orderId,
      appointment: { id: 'appt-1', bookingCode: 'PK-1', customerName: 'Rohan', finalAmount: 499 },
    });

    mockTx.payment.update.mockResolvedValue({ id: 'payment-1', status: 'PAID' });
    mockTx.appointment.update.mockResolvedValue({ id: 'appt-1', paymentStatus: 'PAID' });

    const res = await paymentService.verifyOnlinePayment({
      gatewayOrderId: orderId,
      gatewayPaymentId: paymentId,
      gatewaySignature: validSig,
    });

    expect(res.status).toBe('PAID');
    expect(mockTx.appointment.update).toHaveBeenCalledWith({
      where: { id: 'appt-1' },
      data: { paymentStatus: 'PAID' },
    });
  });

  test('verifyOnlinePayment rejects forged signature and marks payment FAILED', async () => {
    mockPrisma.payment.findUnique.mockResolvedValue({
      id: 'payment-1',
      appointmentId: 'appt-1',
      status: 'PENDING',
      gatewayOrderId: 'order_PK123',
      appointment: { id: 'appt-1' },
    });

    await expect(
      paymentService.verifyOnlinePayment({
        gatewayOrderId: 'order_PK123',
        gatewayPaymentId: 'pay_PK999',
        gatewaySignature: 'forged_signature_hex_value',
      })
    ).rejects.toThrow(AppError);

    expect(mockPrisma.payment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'FAILED' }),
      })
    );
  });

  test('handleGatewayWebhook enforces idempotency for duplicate Razorpay events', async () => {
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';
    const payload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_123', order_id: 'order_123' } } },
    });
    const sig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(payload)
      .digest('hex');

    mockPrisma.processedWebhookEvent.findUnique.mockResolvedValueOnce({ id: 'evt-1' });

    const res = await paymentService.handleGatewayWebhook(payload, sig);
    expect(res.duplicate).toBe(true);
    expect(mockTx.payment.update).not.toHaveBeenCalled();
  });

  test('recordOfflinePayment rejects amount exceeding remaining appointment balance', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValueOnce({
      id: 'appt-1',
      customerId: 'cust-1',
      finalAmount: '500.00',
      paymentStatus: 'PARTIAL',
    });
    mockTx.payment.aggregate.mockResolvedValueOnce({ _sum: { amount: '300.00' } });

    await expect(
      paymentService.recordOfflinePayment({
        appointmentId: 'appt-1',
        method: 'CASH',
        amount: 250,
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
