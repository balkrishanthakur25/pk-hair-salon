const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const AppError = require('../utils/AppError');
const { logAudit } = require('./audit.service');

const createStaff = async (data, actor) => {
  const passwordHash = await bcrypt.hash(data.password, 12);

  const staff = await prisma.$transaction(async (tx) => {
    const created = await tx.staffMember.create({
      data: {
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        passwordHash,
        specialization: data.specialization || null,
        bio: data.bio || null,
        commissionRate: data.commissionRate ?? 0,
      },
    });

    // Default weekly availability (Mon-Sat 09:00-21:00, Sun 10:00-20:00)
    const defaultSchedule = [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
      staffId: created.id,
      dayOfWeek,
      startTime: dayOfWeek === 0 ? '10:00' : '09:00',
      endTime: dayOfWeek === 0 ? '20:00' : '21:00',
      isAvailable: true,
    }));
    await tx.staffAvailability.createMany({ data: defaultSchedule });

    if (Array.isArray(data.serviceIds) && data.serviceIds.length > 0) {
      await tx.staffService.createMany({
        data: data.serviceIds.map((serviceId) => ({ staffId: created.id, serviceId })),
        skipDuplicates: true,
      });
    }

    return created;
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'CREATE_STAFF',
    entityType: 'StaffMember',
    entityId: staff.id,
    newData: { fullName: staff.fullName, email: staff.email },
  });

  const { passwordHash: _, ...safeStaff } = staff;
  return safeStaff;
};

const listStaff = async ({ activeOnly = false }) => {
  const where = activeOnly ? { isActive: true } : {};
  return prisma.staffMember.findMany({
    where,
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      specialization: true,
      bio: true,
      avatarUrl: true,
      commissionRate: true,
      isActive: true,
      createdAt: true,
      services: {
        include: { service: { select: { id: true, name: true, price: true, durationMinutes: true } } },
      },
      availabilities: { orderBy: { dayOfWeek: 'asc' } },
    },
    orderBy: { fullName: 'asc' },
  });
};

const getStaffById = async (id) => {
  const staff = await prisma.staffMember.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      specialization: true,
      bio: true,
      avatarUrl: true,
      commissionRate: true,
      isActive: true,
      createdAt: true,
      services: { include: { service: true } },
      availabilities: { orderBy: { dayOfWeek: 'asc' } },
      timeOffs: { orderBy: { startDate: 'desc' }, take: 10 },
    },
  });
  if (!staff) throw new AppError('Staff member not found.', 404);
  return staff;
};

const updateStaff = async (id, data, actor) => {
  const existing = await prisma.staffMember.findUnique({ where: { id } });
  if (!existing) throw new AppError('Staff member not found.', 404);

  const updated = await prisma.staffMember.update({
    where: { id },
    data: {
      fullName: data.fullName ?? existing.fullName,
      phone: data.phone ?? existing.phone,
      specialization: data.specialization !== undefined ? data.specialization : existing.specialization,
      bio: data.bio !== undefined ? data.bio : existing.bio,
      commissionRate: data.commissionRate !== undefined ? data.commissionRate : existing.commissionRate,
      isActive: data.isActive !== undefined ? data.isActive : existing.isActive,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      specialization: true,
      bio: true,
      commissionRate: true,
      isActive: true,
    },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'UPDATE_STAFF',
    entityType: 'StaffMember',
    entityId: id,
    newData: updated,
  });

  return updated;
};

const removeStaff = async (id, actor) => {
  const existing = await prisma.staffMember.findUnique({ where: { id } });
  if (!existing) throw new AppError('Staff member not found.', 404);

  await prisma.staffMember.update({
    where: { id },
    data: { isActive: false },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'DEACTIVATE_STAFF',
    entityType: 'StaffMember',
    entityId: id,
  });

  return { message: 'Staff member deactivated successfully.' };
};

const assignServices = async (staffId, serviceIds, actor) => {
  const staff = await prisma.staffMember.findUnique({ where: { id: staffId } });
  if (!staff) throw new AppError('Staff member not found.', 404);

  await prisma.$transaction(async (tx) => {
    await tx.staffService.deleteMany({ where: { staffId } });
    if (serviceIds.length > 0) {
      await tx.staffService.createMany({
        data: serviceIds.map((serviceId) => ({ staffId, serviceId })),
        skipDuplicates: true,
      });
    }
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'ASSIGN_STAFF_SERVICES',
    entityType: 'StaffMember',
    entityId: staffId,
    newData: { serviceIds },
  });

  return getStaffById(staffId);
};

const updateAvailability = async (staffId, availabilities, actor) => {
  const staff = await prisma.staffMember.findUnique({ where: { id: staffId } });
  if (!staff) throw new AppError('Staff member not found.', 404);

  await prisma.$transaction(async (tx) => {
    for (const item of availabilities) {
      await tx.staffAvailability.upsert({
        where: { staffId_dayOfWeek: { staffId, dayOfWeek: item.dayOfWeek } },
        update: {
          startTime: item.startTime,
          endTime: item.endTime,
          isAvailable: item.isAvailable,
        },
        create: {
          staffId,
          dayOfWeek: item.dayOfWeek,
          startTime: item.startTime,
          endTime: item.endTime,
          isAvailable: item.isAvailable,
        },
      });
    }
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'UPDATE_STAFF_AVAILABILITY',
    entityType: 'StaffMember',
    entityId: staffId,
  });

  return prisma.staffAvailability.findMany({
    where: { staffId },
    orderBy: { dayOfWeek: 'asc' },
  });
};

const addTimeOff = async (staffId, { startDate, endDate, reason }) => {
  const staff = await prisma.staffMember.findUnique({ where: { id: staffId } });
  if (!staff) throw new AppError('Staff member not found.', 404);

  return prisma.staffTimeOff.create({
    data: {
      staffId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason: reason || null,
    },
  });
};

const getStaffBookings = async (staffId, { date, status, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const where = { staffId };
  if (date) where.appointmentDate = new Date(`${date}T00:00:00.000Z`);
  if (status) where.status = status;

  const [items, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      orderBy: [{ appointmentDate: 'desc' }, { startTime: 'asc' }],
      skip,
      take: limit,
      include: {
        service: { select: { id: true, name: true, durationMinutes: true, price: true } },
        bookingSource: { select: { code: true, label: true } },
      },
    }),
    prisma.appointment.count({ where }),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getStaffPerformance = async (staffId, { startDate, endDate }) => {
  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.appointmentDate = {};
    if (startDate) dateFilter.appointmentDate.gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) dateFilter.appointmentDate.lte = new Date(`${endDate}T00:00:00.000Z`);
  }

  const [totalBookings, completedBookings, cancelledBookings, revenueAgg, reviewAgg] = await Promise.all([
    prisma.appointment.count({ where: { staffId, ...dateFilter } }),
    prisma.appointment.count({ where: { staffId, status: 'COMPLETED', ...dateFilter } }),
    prisma.appointment.count({ where: { staffId, status: { in: ['CANCELLED', 'NO_SHOW'] }, ...dateFilter } }),
    prisma.appointment.aggregate({
      where: { staffId, status: 'COMPLETED', ...dateFilter },
      _sum: { finalAmount: true },
    }),
    prisma.customerReview.aggregate({
      where: { staffId },
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  return {
    staffId,
    totalBookings,
    completedBookings,
    cancelledBookings,
    totalRevenue: Number(revenueAgg._sum.finalAmount || 0),
    averageRating: reviewAgg._avg.rating ? Number(reviewAgg._avg.rating.toFixed(2)) : null,
    totalReviews: reviewAgg._count.rating,
  };
};

module.exports = {
  createStaff,
  listStaff,
  getStaffById,
  updateStaff,
  removeStaff,
  assignServices,
  updateAvailability,
  addTimeOff,
  getStaffBookings,
  getStaffPerformance,
};
