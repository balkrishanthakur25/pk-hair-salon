const crypto = require('crypto');
const prisma = require('../config/database');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { verifyHmacSha256 } = require('../utils/crypto');
const notificationService = require('./notification.service');
const { logAudit } = require('./audit.service');

const createOnlinePaymentOrder = async ({ appointmentId }) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { customer: true },
  });
  if (!appointment) throw new AppError('Appointment not found.', 404);
  if (appointment.paymentStatus === 'PAID') {
    throw new AppError('This appointment is already paid.', 400);
  }

  if (!env.payment.razorpayKeyId || !env.payment.razorpayKeySecret) {
    throw new AppError(
      'Online payment gateway is not configured. RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are required.',
      503
    );
  }

  const amountPaise = Math.round(Number(appointment.finalAmount) * 100);
  const authHeader = Buffer.from(`${env.payment.razorpayKeyId}:${env.payment.razorpayKeySecret}`).toString('base64');

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: appointment.bookingCode,
      notes: {
        appointmentId: appointment.id,
        bookingCode: appointment.bookingCode,
      },
    }),
  });

  const orderData = await response.json();
  if (!response.ok) {
    throw new AppError(orderData?.error?.description || 'Failed to create payment gateway order.', 502);
  }

  const payment = await prisma.payment.create({
    data: {
      appointmentId: appointment.id,
      customerId: appointment.customerId,
      amount: appointment.finalAmount,
      currency: 'INR',
      method: 'ONLINE_GATEWAY',
      status: 'PENDING',
      gatewayProvider: env.payment.provider,
      gatewayOrderId: orderData.id,
      metadata: orderData,
    },
  });

  return {
    paymentId: payment.id,
    gatewayOrderId: orderData.id,
    amount: Number(appointment.finalAmount),
    currency: 'INR',
    keyId: env.payment.razorpayKeyId,
  };
};

/**
 * Server-side cryptographic verification of online payment before marking PAID.
 */
const verifyOnlinePayment = async ({ gatewayOrderId, gatewayPaymentId, gatewaySignature }, actor = null) => {
  if (!env.payment.razorpayKeySecret) {
    throw new AppError('Payment gateway secret is not configured.', 503);
  }

  const payment = await prisma.payment.findUnique({
    where: { gatewayOrderId },
    include: { appointment: { include: { service: true, staff: true } } },
  });

  if (!payment) throw new AppError('Payment order not found.', 404);
  if (payment.status === 'PAID') {
    return payment;
  }

  const expectedSignature = crypto
    .createHmac('sha256', env.payment.razorpayKeySecret)
    .update(`${gatewayOrderId}|${gatewayPaymentId}`)
    .digest('hex');

  const sigBuf = Buffer.from(gatewaySignature || '');
  const expBuf = Buffer.from(expectedSignature);
  const isValid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

  if (!isValid) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'FAILED', gatewayPaymentId, gatewaySignature },
    });
    throw new AppError('Payment signature verification failed. Payment not marked as paid.', 400);
  }

  const updatedPayment = await prisma.$transaction(async (tx) => {
    const p = await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: 'PAID',
        gatewayPaymentId,
        gatewaySignature,
        verifiedAt: new Date(),
        verifiedBy: actor?.id || 'GATEWAY_VERIFICATION',
      },
    });

    await tx.appointment.update({
      where: { id: payment.appointmentId },
      data: { paymentStatus: 'PAID' },
    });

    return p;
  });

  await logAudit({
    actorType: actor?.actorType || 'SYSTEM',
    actorId: actor?.id || null,
    action: 'VERIFY_ONLINE_PAYMENT',
    entityType: 'Payment',
    entityId: updatedPayment.id,
    newData: { gatewayOrderId, gatewayPaymentId, status: 'PAID' },
  });

  notificationService
    .sendAppointmentNotification({
      appointment: payment.appointment,
      eventType: 'PAYMENT_CONFIRMATION',
      channel: 'WHATSAPP',
    })
    .catch(() => {});

  return updatedPayment;
};

const handleGatewayWebhook = async (rawBody, signatureHeader) => {
  if (!env.payment.razorpayWebhookSecret) {
    throw new AppError('Webhook secret is not configured.', 503);
  }

  const isValid = verifyHmacSha256(rawBody, signatureHeader, env.payment.razorpayWebhookSecret);
  if (!isValid) {
    throw new AppError('Invalid payment webhook signature.', 401);
  }

  const payload = JSON.parse(rawBody.toString('utf8'));
  const event = payload.event;
  const entity = payload?.payload?.payment?.entity;

  if (!entity?.order_id) {
    return { ignored: true };
  }

  const eventId = `${event}:${entity.id || entity.order_id}`;
  const existingEvent = await prisma.processedWebhookEvent.findUnique({ where: { eventId } });
  if (existingEvent) {
    return { duplicate: true, event };
  }

  const payment = await prisma.payment.findUnique({
    where: { gatewayOrderId: entity.order_id },
  });
  if (!payment) return { ignored: true };

  if (event === 'payment.captured' && payment.status !== 'PAID') {
    await prisma.$transaction(async (tx) => {
      await tx.processedWebhookEvent.create({
        data: { provider: 'razorpay', eventId, eventType: event },
      });
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'PAID',
          gatewayPaymentId: entity.id,
          verifiedAt: new Date(),
          verifiedBy: 'RAZORPAY_WEBHOOK',
        },
      });
      await tx.appointment.update({
        where: { id: payment.appointmentId },
        data: { paymentStatus: 'PAID' },
      });
    });
  } else if (event === 'payment.failed' && payment.status === 'PENDING') {
    await prisma.$transaction(async (tx) => {
      await tx.processedWebhookEvent.create({
        data: { provider: 'razorpay', eventId, eventType: event },
      });
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED', gatewayPaymentId: entity.id },
      });
    });
  }

  return { processed: true, event };
};

const recordOfflinePayment = async ({ appointmentId, method, amount, upiTransactionRef }, actor) => {
  if (!['CASH', 'UPI'].includes(method)) {
    throw new AppError('Offline payment method must be CASH or UPI.', 400);
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { service: true, staff: true },
  });
  if (!appointment) throw new AppError('Appointment not found.', 404);
  if (appointment.paymentStatus === 'PAID') {
    throw new AppError('Appointment is already marked as paid.', 400);
  }

  const payAmount = amount !== undefined ? Number(amount) : Number(appointment.finalAmount);

  const payment = await prisma.$transaction(async (tx) => {
    const existingPaidAgg = await tx.payment.aggregate({
      where: { appointmentId: appointment.id, status: 'PAID' },
      _sum: { amount: true },
    });
    const alreadyPaid = Number(existingPaidAgg._sum.amount || 0);
    if (alreadyPaid + payAmount > Number(appointment.finalAmount)) {
      throw new AppError(
        `Payment amount exceeds remaining balance (${Math.max(0, Number(appointment.finalAmount) - alreadyPaid)}).`,
        400
      );
    }

    const created = await tx.payment.create({
      data: {
        appointmentId: appointment.id,
        customerId: appointment.customerId,
        amount: payAmount,
        currency: 'INR',
        method,
        status: 'PAID',
        upiTransactionRef: method === 'UPI' ? upiTransactionRef || null : null,
        verifiedAt: new Date(),
        verifiedBy: actor?.id || null,
      },
    });

    await tx.appointment.update({
      where: { id: appointment.id },
      data: {
        paymentStatus: alreadyPaid + payAmount >= Number(appointment.finalAmount) ? 'PAID' : 'PARTIAL',
      },
    });

    return created;
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'RECORD_OFFLINE_PAYMENT',
    entityType: 'Payment',
    entityId: payment.id,
    newData: { method, amount: payAmount },
  });

  notificationService
    .sendAppointmentNotification({
      appointment,
      eventType: 'PAYMENT_CONFIRMATION',
      channel: 'WHATSAPP',
    })
    .catch(() => {});

  return payment;
};

const processRefund = async ({ paymentId, amount, reason }, actor) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { refunds: true },
  });
  if (!payment) throw new AppError('Payment record not found.', 404);
  if (payment.status !== 'PAID') {
    throw new AppError('Only paid payments can be refunded.', 400);
  }

  const alreadyRefunded = payment.refunds.reduce((sum, r) => sum + Number(r.amount), 0);
  const refundAmount = amount !== undefined ? Number(amount) : Number(payment.amount) - alreadyRefunded;

  if (refundAmount <= 0 || alreadyRefunded + refundAmount > Number(payment.amount)) {
    throw new AppError('Invalid refund amount.', 400);
  }

  const refund = await prisma.$transaction(async (tx) => {
    const rec = await tx.refundRecord.create({
      data: {
        paymentId,
        amount: refundAmount,
        reason,
        processedBy: actor?.id || null,
      },
    });

    const fullyRefunded = alreadyRefunded + refundAmount >= Number(payment.amount);
    if (fullyRefunded) {
      await tx.payment.update({ where: { id: paymentId }, data: { status: 'REFUNDED' } });
      await tx.appointment.update({ where: { id: payment.appointmentId }, data: { paymentStatus: 'REFUNDED' } });
    }

    return rec;
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'PROCESS_REFUND',
    entityType: 'RefundRecord',
    entityId: refund.id,
    newData: { paymentId, amount: refundAmount, reason },
  });

  return refund;
};

const listPayments = async ({ status, method, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const where = {};
  if (status) where.status = status;
  if (method) where.method = method;

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        appointment: { select: { id: true, bookingCode: true, customerName: true, appointmentDate: true } },
        refunds: true,
      },
    }),
    prisma.payment.count({ where }),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

module.exports = {
  createOnlinePaymentOrder,
  verifyOnlinePayment,
  handleGatewayWebhook,
  recordOfflinePayment,
  processRefund,
  listPayments,
};
