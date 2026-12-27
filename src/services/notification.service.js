const prisma = require('../config/database');
const whatsappService = require('./whatsapp.service');
const emailService = require('./email.service');
const AppError = require('../utils/AppError');

const buildMessage = (eventType, appointment) => {
  const dateStr = appointment.appointmentDate instanceof Date
    ? appointment.appointmentDate.toISOString().slice(0, 10)
    : String(appointment.appointmentDate).slice(0, 10);

  const serviceName = appointment.service?.name || 'Salon Service';
  const staffName = appointment.staff?.fullName || 'Our Stylist';

  switch (eventType) {
    case 'NEW_BOOKING':
      return {
        title: 'New Booking Received',
        message: `Hi ${appointment.customerName}, your booking (${appointment.bookingCode}) for ${serviceName} with ${staffName} on ${dateStr} at ${appointment.startTime} has been received at PK Hair Salon.`,
      };
    case 'BOOKING_CONFIRMATION':
      return {
        title: 'Booking Confirmed',
        message: `Hi ${appointment.customerName}, your PK Hair Salon appointment (${appointment.bookingCode}) for ${serviceName} with ${staffName} on ${dateStr} at ${appointment.startTime} is CONFIRMED.`,
      };
    case 'BOOKING_CANCELLATION':
      return {
        title: 'Booking Cancelled',
        message: `Hi ${appointment.customerName}, your PK Hair Salon appointment (${appointment.bookingCode}) scheduled for ${dateStr} at ${appointment.startTime} has been cancelled.`,
      };
    case 'BOOKING_STATUS_UPDATE':
      return {
        title: `Booking Status: ${appointment.status}`,
        message: `Hi ${appointment.customerName}, your PK Hair Salon booking (${appointment.bookingCode}) status is now ${appointment.status}.`,
      };
    case 'APPOINTMENT_REMINDER':
      return {
        title: 'Appointment Reminder',
        message: `Reminder from PK Hair Salon: You have ${serviceName} with ${staffName} today (${dateStr}) at ${appointment.startTime}. Booking ID: ${appointment.bookingCode}.`,
      };
    case 'PAYMENT_CONFIRMATION':
      return {
        title: 'Payment Confirmed',
        message: `Thank you ${appointment.customerName}! Payment of INR ${appointment.finalAmount} for booking ${appointment.bookingCode} at PK Hair Salon has been confirmed.`,
      };
    default:
      return {
        title: 'PK Hair Salon Update',
        message: `Update regarding your booking ${appointment.bookingCode}.`,
      };
  }
};

const sendAppointmentNotification = async ({ appointment, eventType, channel = 'WHATSAPP' }) => {
  const { title, message } = buildMessage(eventType, appointment);

  const notification = await prisma.notification.create({
    data: {
      recipientType: 'CUSTOMER',
      customerId: appointment.customerId,
      appointmentId: appointment.id,
      channel,
      eventType,
      title,
      message,
      status: 'PENDING',
    },
  });

  if (channel === 'WHATSAPP' && appointment.customerPhone) {
    const result = await whatsappService.sendTextMessage({
      to: appointment.customerPhone,
      message,
    });

    return prisma.notification.update({
      where: { id: notification.id },
      data: result.sent
        ? { status: 'SENT', externalMessageId: result.messageId, sentAt: new Date() }
        : { status: 'FAILED', errorMessage: result.error },
    });
  }

  if (channel === 'EMAIL' && appointment.customer?.email) {
    const result = await emailService.sendEmail({
      to: appointment.customer.email,
      subject: `PK Hair Salon — ${title}`,
      text: message,
    });

    return prisma.notification.update({
      where: { id: notification.id },
      data: result.sent
        ? { status: 'SENT', externalMessageId: result.messageId, sentAt: new Date() }
        : { status: 'FAILED', errorMessage: result.error },
    });
  }

  // IN_APP notifications are immediately available
  if (channel === 'IN_APP') {
    return prisma.notification.update({
      where: { id: notification.id },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }

  return notification;
};

const retryFailedNotifications = async (maxRetries = 3) => {
  const failed = await prisma.notification.findMany({
    where: { status: 'FAILED', retryCount: { lt: maxRetries }, channel: { in: ['WHATSAPP', 'EMAIL'] } },
    include: { customer: true },
    take: 50,
  });

  const results = [];
  for (const notif of failed) {
    let dispatchResult = { sent: false, error: 'Missing recipient contact' };
    if (notif.channel === 'WHATSAPP' && notif.customer?.phone) {
      dispatchResult = await whatsappService.sendTextMessage({
        to: notif.customer.phone,
        message: notif.message,
      });
    } else if (notif.channel === 'EMAIL' && notif.customer?.email) {
      dispatchResult = await emailService.sendEmail({
        to: notif.customer.email,
        subject: `PK Hair Salon — ${notif.title}`,
        text: notif.message,
      });
    }

    await prisma.notification.update({
      where: { id: notif.id },
      data: dispatchResult.sent
        ? { status: 'SENT', externalMessageId: dispatchResult.messageId, sentAt: new Date(), retryCount: { increment: 1 } }
        : { retryCount: { increment: 1 }, errorMessage: dispatchResult.error },
    });

    results.push({ id: notif.id, sent: dispatchResult.sent });
  }

  return { retried: results.length, results };
};

const listNotifications = async ({ channel, status, eventType, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const where = {};
  if (channel) where.channel = channel;
  if (status) where.status = status;
  if (eventType) where.eventType = eventType;

  const [items, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.notification.count({ where }),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const markAsRead = async (id) => {
  const existing = await prisma.notification.findUnique({ where: { id } });
  if (!existing) throw new AppError('Notification not found.', 404);

  return prisma.notification.update({
    where: { id },
    data: { status: 'READ', readAt: new Date() },
  });
};

const dispatchUpcomingReminders = async (windowHours = 2) => {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + windowHours * 60 * 60 * 1000);

  const upcoming = await prisma.appointment.findMany({
    where: {
      status: 'CONFIRMED',
      reminderSent: false,
      startAt: { gte: now, lte: windowEnd },
    },
    include: { service: true, staff: true },
  });

  const results = [];
  for (const appt of upcoming) {
    const notif = await sendAppointmentNotification({
      appointment: appt,
      eventType: 'APPOINTMENT_REMINDER',
      channel: 'WHATSAPP',
    });
    await prisma.appointment.update({
      where: { id: appt.id },
      data: { reminderSent: true },
    });
    results.push({ appointmentId: appt.id, bookingCode: appt.bookingCode, status: notif.status });
  }

  return { processed: results.length, results };
};

module.exports = {
  sendAppointmentNotification,
  listNotifications,
  markAsRead,
  dispatchUpcomingReminders,
  retryFailedNotifications,
};
