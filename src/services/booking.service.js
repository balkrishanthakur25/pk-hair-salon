const prisma = require('../config/database');
const AppError = require('../utils/AppError');
const { generateBookingCode } = require('../utils/crypto');
const { timeToMinutes, minutesToTime, combineDateAndTime, parseDateOnly, getDayOfWeek } = require('../utils/time');
const offerService = require('./offer.service');
const notificationService = require('./notification.service');
const { logAudit } = require('./audit.service');

const ACTIVE_SLOT_STATUSES = ['PENDING', 'CONFIRMED'];

const validateScheduleAndAvailability = async (tx, { staffId, serviceId, appointmentDateStr, startTime, durationMinutes }) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  if (appointmentDateStr < todayStr) {
    throw new AppError('Cannot book an appointment in the past.', 400);
  }

  const dayOfWeek = getDayOfWeek(appointmentDateStr);
  const dateOnly = parseDateOnly(appointmentDateStr);
  const startMin = timeToMinutes(startTime);
  const endMin = startMin + durationMinutes;
  const endTime = minutesToTime(endMin);

  // 1. Check Salon Holiday & Working Hours
  const holiday = await tx.salonHoliday.findUnique({ where: { date: dateOnly } });
  if (holiday) {
    throw new AppError(`The salon is closed for a holiday (${holiday.name}).`, 400);
  }

  const salonHours = await tx.salonWorkingHour.findUnique({ where: { dayOfWeek } });
  if (!salonHours || salonHours.isClosed) {
    throw new AppError('The salon is closed on the selected date.', 400);
  }
  const openMin = timeToMinutes(salonHours.openTime);
  const closeMin = timeToMinutes(salonHours.closeTime);
  if (startMin < openMin || endMin > closeMin) {
    throw new AppError(
      `Selected time is outside salon working hours (${salonHours.openTime} - ${salonHours.closeTime}).`,
      400
    );
  }
  if (salonHours.breakStart && salonHours.breakEnd) {
    const breakStart = timeToMinutes(salonHours.breakStart);
    const breakEnd = timeToMinutes(salonHours.breakEnd);
    if (startMin < breakEnd && endMin > breakStart) {
      throw new AppError(
        `Selected time overlaps with salon break (${salonHours.breakStart} - ${salonHours.breakEnd}).`,
        400
      );
    }
  }

  // 2. Check Staff Availability & Time-off
  const staffAvail = await tx.staffAvailability.findUnique({
    where: { staffId_dayOfWeek: { staffId, dayOfWeek } },
  });
  if (!staffAvail || !staffAvail.isAvailable) {
    throw new AppError('Selected barber is not available on this day of the week.', 400);
  }
  const staffStart = timeToMinutes(staffAvail.startTime);
  const staffEnd = timeToMinutes(staffAvail.endTime);
  if (startMin < staffStart || endMin > staffEnd) {
    throw new AppError(
      `Selected time is outside the barber's working hours (${staffAvail.startTime} - ${staffAvail.endTime}).`,
      400
    );
  }

  const timeOff = await tx.staffTimeOff.findFirst({
    where: {
      staffId,
      startDate: { lte: dateOnly },
      endDate: { gte: dateOnly },
    },
  });
  if (timeOff) {
    throw new AppError('Selected barber is on leave on the selected date.', 400);
  }

  // 3. Check if staff is assigned to this service (when assignments exist)
  const staffServiceCount = await tx.staffService.count({ where: { staffId } });
  if (staffServiceCount > 0) {
    const assigned = await tx.staffService.findUnique({
      where: { staffId_serviceId: { staffId, serviceId } },
    });
    if (!assigned) {
      throw new AppError('Selected barber is not assigned to perform this service.', 400);
    }
  }

  const startAt = combineDateAndTime(appointmentDateStr, startTime);
  const endAt = combineDateAndTime(appointmentDateStr, endTime);

  // 4. Prevent double bookings and overlapping appointments
  const overlapping = await tx.appointment.findFirst({
    where: {
      staffId,
      appointmentDate: dateOnly,
      status: { in: ACTIVE_SLOT_STATUSES },
      AND: [{ startAt: { lt: endAt } }, { endAt: { gt: startAt } }],
    },
  });

  if (overlapping) {
    throw new AppError(
      `Time slot conflicts with an existing appointment (${overlapping.startTime} - ${overlapping.endTime}).`,
      409
    );
  }

  return { dateOnly, endTime, startAt, endAt };
};

const runSerializableTx = async (fn) => {
  try {
    return await prisma.$transaction(fn, { isolationLevel: 'Serializable' });
  } catch (err) {
    if (err.code === 'P2034') {
      throw new AppError('This time slot was just reserved by another request. Please select another slot.', 409);
    }
    throw err;
  }
};

const createBooking = async (data, actor = null) => {
  const {
    customerName,
    customerPhone,
    customerEmail,
    serviceId,
    staffId,
    bookingSourceCode,
    appointmentDate,
    startTime,
    couponCode,
    notes,
  } = data;

  const booking = await runSerializableTx(async (tx) => {
    const service = await tx.service.findUnique({ where: { id: serviceId } });
    if (!service || !service.isActive) {
      throw new AppError('Selected service is not available.', 404);
    }

    const staff = await tx.staffMember.findUnique({ where: { id: staffId } });
    if (!staff || !staff.isActive) {
      throw new AppError('Selected barber is not available.', 404);
    }

    const source = await tx.bookingSource.findUnique({ where: { code: bookingSourceCode } });
    if (!source || !source.isActive) {
      throw new AppError('Invalid booking source.', 400);
    }

    const { dateOnly, endTime, startAt, endAt } = await validateScheduleAndAvailability(tx, {
      staffId,
      serviceId,
      appointmentDateStr: appointmentDate,
      startTime,
      durationMinutes: service.durationMinutes,
    });

    // Upsert customer by phone
    let customer = await tx.customer.findUnique({ where: { phone: customerPhone } });
    if (!customer) {
      customer = await tx.customer.create({
        data: {
          fullName: customerName,
          phone: customerPhone,
          email: customerEmail || null,
        },
      });
    }

    const servicePrice = Number(service.price);
    let discountAmount = 0;
    let couponId = null;

    if (couponCode) {
      const couponResult = await offerService.validateAndCalculateDiscount(couponCode, servicePrice, tx);
      discountAmount = couponResult.discountAmount;
      couponId = couponResult.coupon.id;

      await tx.offerCoupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    const finalAmount = Math.max(0, Number((servicePrice - discountAmount).toFixed(2)));
    const initialStatus = bookingSourceCode === 'WALK_IN' ? 'CONFIRMED' : 'PENDING';

    const created = await tx.appointment.create({
      data: {
        bookingCode: generateBookingCode(),
        customerId: customer.id,
        customerName,
        customerPhone,
        serviceId: service.id,
        staffId: staff.id,
        bookingSourceId: source.id,
        appointmentDate: dateOnly,
        startTime,
        endTime,
        startAt,
        endAt,
        servicePrice,
        discountAmount,
        finalAmount,
        couponId,
        status: initialStatus,
        paymentStatus: 'PENDING',
        notes: notes || null,
        createdByAdminId: actor?.actorType === 'ADMIN' ? actor.id : null,
      },
      include: {
        service: true,
        staff: { select: { id: true, fullName: true } },
        bookingSource: true,
        customer: { select: { id: true, fullName: true, phone: true } },
      },
    });

    return created;
  });

  await logAudit({
    actorType: actor?.actorType || (bookingSourceCode === 'WHATSAPP' ? 'WEBHOOK' : 'SYSTEM'),
    actorId: actor?.id || null,
    action: 'CREATE_BOOKING',
    entityType: 'Appointment',
    entityId: booking.id,
    newData: {
      bookingCode: booking.bookingCode,
      source: bookingSourceCode,
      status: booking.status,
      appointmentDate,
      startTime,
    },
  });

  // Trigger notification asynchronously without failing booking creation
  notificationService
    .sendAppointmentNotification({
      appointment: booking,
      eventType: booking.status === 'CONFIRMED' ? 'BOOKING_CONFIRMATION' : 'NEW_BOOKING',
      channel: 'WHATSAPP',
    })
    .catch(() => {});

  return booking;
};

const getAvailableSlots = async ({ date, serviceId, staffId }) => {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.isActive) throw new AppError('Service not found.', 404);

  const dayOfWeek = getDayOfWeek(date);
  const dateOnly = parseDateOnly(date);

  const holiday = await prisma.salonHoliday.findUnique({ where: { date: dateOnly } });
  if (holiday) {
    return { date, slots: [], reason: `Salon is closed for ${holiday.name}.` };
  }

  const salonHours = await prisma.salonWorkingHour.findUnique({ where: { dayOfWeek } });
  if (!salonHours || salonHours.isClosed) {
    return { date, slots: [], reason: 'Salon is closed on this date.' };
  }

  const staffAvail = await prisma.staffAvailability.findUnique({
    where: { staffId_dayOfWeek: { staffId, dayOfWeek } },
  });
  if (!staffAvail || !staffAvail.isAvailable) {
    return { date, slots: [], reason: 'Barber is unavailable on this day.' };
  }

  const timeOff = await prisma.staffTimeOff.findFirst({
    where: { staffId, startDate: { lte: dateOnly }, endDate: { gte: dateOnly } },
  });
  if (timeOff) {
    return { date, slots: [], reason: 'Barber is on leave on this date.' };
  }

  const existingBookings = await prisma.appointment.findMany({
    where: {
      staffId,
      appointmentDate: dateOnly,
      status: { in: ACTIVE_SLOT_STATUSES },
    },
    select: { startTime: true, endTime: true },
  });

  const effectiveStart = Math.max(timeToMinutes(salonHours.openTime), timeToMinutes(staffAvail.startTime));
  const effectiveEnd = Math.min(timeToMinutes(salonHours.closeTime), timeToMinutes(staffAvail.endTime));
  const breakStart = salonHours.breakStart ? timeToMinutes(salonHours.breakStart) : null;
  const breakEnd = salonHours.breakEnd ? timeToMinutes(salonHours.breakEnd) : null;

  const interval = 15;
  const duration = service.durationMinutes;
  const slots = [];

  for (let cursor = effectiveStart; cursor + duration <= effectiveEnd; cursor += interval) {
    const slotEnd = cursor + duration;

    if (breakStart !== null && breakEnd !== null && cursor < breakEnd && slotEnd > breakStart) {
      continue;
    }

    const overlapsBooking = existingBookings.some((b) => {
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);
      return cursor < bEnd && slotEnd > bStart;
    });

    if (!overlapsBooking) {
      slots.push({
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(slotEnd),
      });
    }
  }

  return { date, serviceId, staffId, durationMinutes: duration, slots };
};

const listBookings = async ({ date, status, staffId, sourceCode, search, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (date) where.appointmentDate = parseDateOnly(date);
  if (status) where.status = status;
  if (staffId) where.staffId = staffId;
  if (sourceCode) where.bookingSource = { code: sourceCode };
  if (search) {
    where.OR = [
      { bookingCode: { contains: search, mode: 'insensitive' } },
      { customerName: { contains: search, mode: 'insensitive' } },
      { customerPhone: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      orderBy: [{ appointmentDate: 'desc' }, { startTime: 'asc' }],
      skip,
      take: limit,
      include: {
        service: { select: { id: true, name: true, durationMinutes: true } },
        staff: { select: { id: true, fullName: true } },
        bookingSource: { select: { code: true, label: true } },
        payments: { select: { id: true, method: true, status: true, amount: true } },
      },
    }),
    prisma.appointment.count({ where }),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getBookingByIdOrCode = async (idOrCode) => {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrCode);
  const appointment = await prisma.appointment.findFirst({
    where: isUuid ? { id: idOrCode } : { bookingCode: idOrCode },
    include: {
      service: true,
      staff: { select: { id: true, fullName: true, phone: true, specialization: true } },
      bookingSource: true,
      customer: true,
      payments: { include: { refunds: true } },
      review: true,
    },
  });

  if (!appointment) throw new AppError('Appointment not found.', 404);
  return appointment;
};

const updateBookingStatus = async (id, { status, cancellationReason }, actor) => {
  const existing = await prisma.appointment.findUnique({
    where: { id },
    include: { service: true, staff: true },
  });
  if (!existing) throw new AppError('Appointment not found.', 404);

  const updated = await prisma.$transaction(async (tx) => {
    const appt = await tx.appointment.update({
      where: { id },
      data: {
        status,
        cancellationReason: cancellationReason !== undefined ? cancellationReason : existing.cancellationReason,
      },
      include: { service: true, staff: true, bookingSource: true },
    });

    if (status === 'COMPLETED' && existing.status !== 'COMPLETED') {
      await tx.customer.update({
        where: { id: existing.customerId },
        data: {
          totalVisits: { increment: 1 },
          lastVisitAt: new Date(),
          loyaltyPoints: { increment: Math.floor(Number(existing.finalAmount) / 100) },
        },
      });
    }

    return appt;
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'UPDATE_BOOKING_STATUS',
    entityType: 'Appointment',
    entityId: id,
    previousData: { status: existing.status },
    newData: { status },
  });

  let eventType = 'BOOKING_STATUS_UPDATE';
  if (status === 'CONFIRMED') eventType = 'BOOKING_CONFIRMATION';
  if (status === 'CANCELLED') eventType = 'BOOKING_CANCELLATION';

  notificationService
    .sendAppointmentNotification({
      appointment: updated,
      eventType,
      channel: 'WHATSAPP',
    })
    .catch(() => {});

  return updated;
};

const rescheduleBooking = async (id, { appointmentDate, startTime, staffId }, actor = null) => {
  const updated = await runSerializableTx(async (tx) => {
    const existing = await tx.appointment.findUnique({
      where: { id },
      include: { service: true },
    });
    if (!existing) throw new AppError('Appointment not found.', 404);

    if (['COMPLETED', 'CANCELLED', 'REJECTED'].includes(existing.status)) {
      throw new AppError(`Cannot reschedule an appointment with status ${existing.status}.`, 400);
    }

    const targetStaffId = staffId || existing.staffId;
    const staff = await tx.staffMember.findUnique({ where: { id: targetStaffId } });
    if (!staff || !staff.isActive) {
      throw new AppError('Selected barber is not available.', 404);
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    if (appointmentDate < todayStr) {
      throw new AppError('Cannot reschedule an appointment to a past date.', 400);
    }

    // Temporarily exclude current appointment by checking overlap against other appointments
    const dayOfWeek = getDayOfWeek(appointmentDate);
    const dateOnly = parseDateOnly(appointmentDate);
    const startMin = timeToMinutes(startTime);
    const endMin = startMin + existing.service.durationMinutes;
    const endTime = minutesToTime(endMin);

    const holiday = await tx.salonHoliday.findUnique({ where: { date: dateOnly } });
    if (holiday) {
      throw new AppError(`The salon is closed for a holiday (${holiday.name}).`, 400);
    }

    const salonHours = await tx.salonWorkingHour.findUnique({ where: { dayOfWeek } });
    if (!salonHours || salonHours.isClosed) {
      throw new AppError('The salon is closed on the selected date.', 400);
    }
    if (startMin < timeToMinutes(salonHours.openTime) || endMin > timeToMinutes(salonHours.closeTime)) {
      throw new AppError(
        `Selected time is outside salon working hours (${salonHours.openTime} - ${salonHours.closeTime}).`,
        400
      );
    }
    if (salonHours.breakStart && salonHours.breakEnd) {
      const breakStart = timeToMinutes(salonHours.breakStart);
      const breakEnd = timeToMinutes(salonHours.breakEnd);
      if (startMin < breakEnd && endMin > breakStart) {
        throw new AppError(
          `Selected time overlaps with salon break (${salonHours.breakStart} - ${salonHours.breakEnd}).`,
          400
        );
      }
    }

    const staffAvail = await tx.staffAvailability.findUnique({
      where: { staffId_dayOfWeek: { staffId: targetStaffId, dayOfWeek } },
    });
    if (!staffAvail || !staffAvail.isAvailable) {
      throw new AppError('Selected barber is not available on this day of the week.', 400);
    }
    if (startMin < timeToMinutes(staffAvail.startTime) || endMin > timeToMinutes(staffAvail.endTime)) {
      throw new AppError(
        `Selected time is outside the barber's working hours (${staffAvail.startTime} - ${staffAvail.endTime}).`,
        400
      );
    }

    const timeOff = await tx.staffTimeOff.findFirst({
      where: { staffId: targetStaffId, startDate: { lte: dateOnly }, endDate: { gte: dateOnly } },
    });
    if (timeOff) {
      throw new AppError('Selected barber is on leave on the selected date.', 400);
    }

    const startAt = combineDateAndTime(appointmentDate, startTime);
    const endAt = combineDateAndTime(appointmentDate, endTime);

    const overlapping = await tx.appointment.findFirst({
      where: {
        id: { not: id },
        staffId: targetStaffId,
        appointmentDate: dateOnly,
        status: { in: ACTIVE_SLOT_STATUSES },
        AND: [{ startAt: { lt: endAt } }, { endAt: { gt: startAt } }],
      },
    });

    if (overlapping) {
      throw new AppError(
        `Time slot conflicts with an existing appointment (${overlapping.startTime} - ${overlapping.endTime}).`,
        409
      );
    }

    return tx.appointment.update({
      where: { id },
      data: {
        staffId: targetStaffId,
        appointmentDate: dateOnly,
        startTime,
        endTime,
        startAt,
        endAt,
        reminderSent: false,
      },
      include: { service: true, staff: true, bookingSource: true },
    });
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'RESCHEDULE_BOOKING',
    entityType: 'Appointment',
    entityId: id,
    newData: { appointmentDate, startTime, staffId: updated.staffId },
  });

  notificationService
    .sendAppointmentNotification({
      appointment: updated,
      eventType: 'BOOKING_STATUS_UPDATE',
      channel: 'WHATSAPP',
    })
    .catch(() => {});

  return updated;
};

const cancelBooking = async (id, { cancellationReason }, actor = null) => {
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Appointment not found.', 404);
  if (['COMPLETED', 'CANCELLED'].includes(existing.status)) {
    throw new AppError(`Appointment is already ${existing.status}.`, 400);
  }
  return updateBookingStatus(id, { status: 'CANCELLED', cancellationReason }, actor);
};

module.exports = {
  createBooking,
  getAvailableSlots,
  listBookings,
  getBookingByIdOrCode,
  updateBookingStatus,
  rescheduleBooking,
  cancelBooking,
};
