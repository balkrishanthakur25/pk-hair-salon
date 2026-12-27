const prisma = require('../config/database');
const AppError = require('../utils/AppError');
const { logAudit } = require('./audit.service');

const createCustomer = async (data, actor) => {
  const existing = await prisma.customer.findUnique({ where: { phone: data.phone } });
  if (existing) {
    throw new AppError('A customer with this phone number already exists.', 409);
  }

  const customer = await prisma.customer.create({
    data: {
      fullName: data.fullName,
      phone: data.phone,
      email: data.email || null,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
      notes: data.notes || null,
    },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'CREATE_CUSTOMER',
    entityType: 'Customer',
    entityId: customer.id,
    newData: { fullName: customer.fullName, phone: customer.phone },
  });

  return customer;
};

const listCustomers = async ({ search, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.customer.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getCustomerById = async (id) => {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      appointments: {
        orderBy: { appointmentDate: 'desc' },
        take: 20,
        include: {
          service: { select: { id: true, name: true, price: true } },
          staff: { select: { id: true, fullName: true } },
          bookingSource: { select: { code: true, label: true } },
        },
      },
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });

  if (!customer) {
    throw new AppError('Customer not found.', 404);
  }
  return customer;
};

const updateCustomer = async (id, data, actor) => {
  const existing = await prisma.customer.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Customer not found.', 404);
  }

  const updated = await prisma.customer.update({
    where: { id },
    data: {
      fullName: data.fullName ?? existing.fullName,
      phone: data.phone ?? existing.phone,
      email: data.email !== undefined ? data.email : existing.email,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : existing.dateOfBirth,
      notes: data.notes !== undefined ? data.notes : existing.notes,
      isActive: data.isActive !== undefined ? data.isActive : existing.isActive,
    },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'UPDATE_CUSTOMER',
    entityType: 'Customer',
    entityId: id,
    previousData: { fullName: existing.fullName, phone: existing.phone },
    newData: { fullName: updated.fullName, phone: updated.phone },
  });

  return updated;
};

const getCustomerBookingHistory = async (customerId, { page = 1, limit = 20 }) => {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) throw new AppError('Customer not found.', 404);

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    prisma.appointment.findMany({
      where: { customerId },
      orderBy: [{ appointmentDate: 'desc' }, { startTime: 'desc' }],
      skip,
      take: limit,
      include: {
        service: { select: { id: true, name: true, durationMinutes: true } },
        staff: { select: { id: true, fullName: true } },
        bookingSource: { select: { code: true, label: true } },
      },
    }),
    prisma.appointment.count({ where: { customerId } }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const deleteCustomer = async (id, actor) => {
  const existing = await prisma.customer.findUnique({
    where: { id },
    include: { _count: { select: { appointments: true, payments: true } } },
  });
  if (!existing) throw new AppError('Customer not found.', 404);

  if (existing._count.appointments > 0 || existing._count.payments > 0) {
    const deactivated = await prisma.customer.update({
      where: { id },
      data: { isActive: false },
    });
    await logAudit({
      actorType: actor?.actorType || 'ADMIN',
      actorId: actor?.id,
      action: 'DEACTIVATE_CUSTOMER',
      entityType: 'Customer',
      entityId: id,
    });
    return { deactivated: true, customer: deactivated };
  }

  await prisma.customer.delete({ where: { id } });
  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'DELETE_CUSTOMER',
    entityType: 'Customer',
    entityId: id,
  });
  return { deleted: true };
};

const getCustomerPaymentHistory = async (customerId, { page = 1, limit = 20 }) => {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) throw new AppError('Customer not found.', 404);

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        appointment: { select: { id: true, bookingCode: true, appointmentDate: true } },
        refunds: true,
      },
    }),
    prisma.payment.count({ where: { customerId } }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = {
  createCustomer,
  listCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerBookingHistory,
  getCustomerPaymentHistory,
};
