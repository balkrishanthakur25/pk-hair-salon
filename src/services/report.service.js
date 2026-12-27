const prisma = require('../config/database');

const getRevenueSummary = async ({ period = 'MONTHLY', startDate, endDate }) => {
  const now = new Date();
  let fromDate;
  let toDate = endDate ? new Date(`${endDate}T23:59:59.999Z`) : now;

  if (startDate) {
    fromDate = new Date(`${startDate}T00:00:00.000Z`);
  } else if (period === 'DAILY') {
    fromDate = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  } else if (period === 'WEEKLY') {
    fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (period === 'YEARLY') {
    fromDate = new Date(`${now.getUTCFullYear()}-01-01T00:00:00.000Z`);
  } else {
    fromDate = new Date(`${now.toISOString().slice(0, 7)}-01T00:00:00.000Z`);
  }

  const [paymentsByMethod, bookingStats, discountAgg] = await Promise.all([
    prisma.payment.groupBy({
      by: ['method'],
      where: { status: 'PAID', verifiedAt: { gte: fromDate, lte: toDate } },
      _sum: { amount: true },
      _count: { id: true },
    }),
    prisma.appointment.groupBy({
      by: ['status'],
      where: { appointmentDate: { gte: fromDate, lte: toDate } },
      _count: { id: true },
    }),
    prisma.appointment.aggregate({
      where: { status: 'COMPLETED', appointmentDate: { gte: fromDate, lte: toDate } },
      _sum: { servicePrice: true, discountAmount: true, finalAmount: true },
    }),
  ]);

  const methodBreakdown = { CASH: 0, UPI: 0, ONLINE_GATEWAY: 0 };
  for (const row of paymentsByMethod) {
    methodBreakdown[row.method] = Number(row._sum.amount || 0);
  }

  const netRevenue = methodBreakdown.CASH + methodBreakdown.UPI + methodBreakdown.ONLINE_GATEWAY;

  return {
    period,
    fromDate,
    toDate,
    grossRevenue: Number(discountAgg._sum.servicePrice || 0),
    discountTotal: Number(discountAgg._sum.discountAmount || 0),
    netRevenue,
    paymentMethodBreakdown: methodBreakdown,
    bookingStats: bookingStats.map((b) => ({ status: b.status, count: b._count.id })),
  };
};

const getServiceWiseRevenue = async ({ startDate, endDate }) => {
  const where = { status: 'COMPLETED' };
  if (startDate || endDate) {
    where.appointmentDate = {};
    if (startDate) where.appointmentDate.gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) where.appointmentDate.lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  const grouped = await prisma.appointment.groupBy({
    by: ['serviceId'],
    where,
    _count: { id: true },
    _sum: { finalAmount: true },
    orderBy: { _sum: { finalAmount: 'desc' } },
  });

  const services = await prisma.service.findMany({
    where: { id: { in: grouped.map((g) => g.serviceId) } },
    select: { id: true, name: true, price: true },
  });
  const map = Object.fromEntries(services.map((s) => [s.id, s]));

  return grouped.map((g) => ({
    serviceId: g.serviceId,
    serviceName: map[g.serviceId]?.name || 'Unknown',
    completedBookings: g._count.id,
    revenue: Number(g._sum.finalAmount || 0),
  }));
};

const getStaffWisePerformance = async ({ startDate, endDate }) => {
  const where = {};
  if (startDate || endDate) {
    where.appointmentDate = {};
    if (startDate) where.appointmentDate.gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) where.appointmentDate.lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  const staffList = await prisma.staffMember.findMany({
    select: { id: true, fullName: true, specialization: true, isActive: true },
  });

  const grouped = await prisma.appointment.groupBy({
    by: ['staffId', 'status'],
    where,
    _count: { id: true },
    _sum: { finalAmount: true },
  });

  const resultMap = {};
  for (const s of staffList) {
    resultMap[s.id] = {
      staffId: s.id,
      fullName: s.fullName,
      specialization: s.specialization,
      isActive: s.isActive,
      totalBookings: 0,
      completedBookings: 0,
      cancelledBookings: 0,
      revenue: 0,
    };
  }

  for (const row of grouped) {
    const entry = resultMap[row.staffId];
    if (!entry) continue;
    entry.totalBookings += row._count.id;
    if (row.status === 'COMPLETED') {
      entry.completedBookings += row._count.id;
      entry.revenue += Number(row._sum.finalAmount || 0);
    } else if (row.status === 'CANCELLED' || row.status === 'NO_SHOW') {
      entry.cancelledBookings += row._count.id;
    }
  }

  return Object.values(resultMap).sort((a, b) => b.revenue - a.revenue);
};

const getBookingSourceAnalytics = async ({ startDate, endDate }) => {
  const where = {};
  if (startDate || endDate) {
    where.appointmentDate = {};
    if (startDate) where.appointmentDate.gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) where.appointmentDate.lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  const grouped = await prisma.appointment.groupBy({
    by: ['bookingSourceId'],
    where,
    _count: { id: true },
    _sum: { finalAmount: true },
  });

  const sources = await prisma.bookingSource.findMany();
  const map = Object.fromEntries(sources.map((s) => [s.id, s]));

  return grouped.map((g) => ({
    sourceCode: map[g.bookingSourceId]?.code || 'UNKNOWN',
    label: map[g.bookingSourceId]?.label || 'Unknown',
    totalBookings: g._count.id,
    totalValue: Number(g._sum.finalAmount || 0),
  }));
};

const getCustomerGrowth = async ({ months = 6 }) => {
  const startDate = new Date();
  startDate.setUTCMonth(startDate.getUTCMonth() - months + 1);
  startDate.setUTCDate(1);
  startDate.setUTCHours(0, 0, 0, 0);

  const customers = await prisma.customer.findMany({
    where: { createdAt: { gte: startDate } },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  const monthlyBuckets = {};
  for (const c of customers) {
    const key = c.createdAt.toISOString().slice(0, 7);
    monthlyBuckets[key] = (monthlyBuckets[key] || 0) + 1;
  }

  return {
    totalCustomers: await prisma.customer.count(),
    monthlyNewCustomers: Object.entries(monthlyBuckets).map(([month, count]) => ({ month, count })),
  };
};

const getCouponStats = async () => {
  const [coupons, discountAgg] = await Promise.all([
    prisma.offerCoupon.findMany({
      orderBy: { usedCount: 'desc' },
      select: {
        id: true,
        code: true,
        title: true,
        discountType: true,
        discountValue: true,
        usedCount: true,
        usageLimit: true,
        isActive: true,
        validUntil: true,
      },
    }),
    prisma.appointment.aggregate({
      where: { couponId: { not: null }, status: { notIn: ['CANCELLED', 'REJECTED'] } },
      _sum: { discountAmount: true },
      _count: { id: true },
    }),
  ]);

  return {
    totalCoupons: coupons.length,
    activeCoupons: coupons.filter((c) => c.isActive).length,
    totalDiscountedBookings: discountAgg._count.id,
    totalDiscountGiven: Number(discountAgg._sum.discountAmount || 0),
    coupons,
  };
};

module.exports = {
  getRevenueSummary,
  getServiceWiseRevenue,
  getStaffWisePerformance,
  getBookingSourceAnalytics,
  getCustomerGrowth,
  getCouponStats,
};
