const prisma = require('../config/database');

const getDateBounds = () => {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const todayDate = new Date(`${todayStr}T00:00:00.000Z`);

  const monthStartStr = `${todayStr.slice(0, 7)}-01`;
  const monthStartDate = new Date(`${monthStartStr}T00:00:00.000Z`);

  return { todayDate, monthStartDate };
};

const getDashboardOverview = async () => {
  const { todayDate, monthStartDate } = getDateBounds();

  const [
    totalBookings,
    todaysBookings,
    pendingBookings,
    completedBookings,
    cancelledBookings,
    totalCustomers,
    totalStaff,
    totalRevenueAgg,
    dailyRevenueAgg,
    monthlyRevenueAgg,
    couponAgg,
    recentAppointments,
    popularServicesRaw,
    statusBreakdownRaw,
  ] = await Promise.all([
    prisma.appointment.count(),
    prisma.appointment.count({ where: { appointmentDate: todayDate } }),
    prisma.appointment.count({ where: { status: 'PENDING' } }),
    prisma.appointment.count({ where: { status: 'COMPLETED' } }),
    prisma.appointment.count({ where: { status: 'CANCELLED' } }),
    prisma.customer.count({ where: { isActive: true } }),
    prisma.staffMember.count({ where: { isActive: true } }),
    prisma.payment.aggregate({
      where: { status: 'PAID' },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { status: 'PAID', verifiedAt: { gte: todayDate } },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { status: 'PAID', verifiedAt: { gte: monthStartDate } },
      _sum: { amount: true },
    }),
    prisma.offerCoupon.aggregate({
      where: { isActive: true },
      _count: { id: true },
      _sum: { usedCount: true },
    }),
    prisma.appointment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        service: { select: { id: true, name: true } },
        staff: { select: { id: true, fullName: true } },
        bookingSource: { select: { code: true, label: true } },
      },
    }),
    prisma.appointment.groupBy({
      by: ['serviceId'],
      where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
      _count: { serviceId: true },
      _sum: { finalAmount: true },
      orderBy: { _count: { serviceId: 'desc' } },
      take: 5,
    }),
    prisma.appointment.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
  ]);

  const serviceIds = popularServicesRaw.map((p) => p.serviceId);
  const services = serviceIds.length
    ? await prisma.service.findMany({
        where: { id: { in: serviceIds } },
        select: { id: true, name: true, price: true },
      })
    : [];
  const serviceMap = Object.fromEntries(services.map((s) => [s.id, s]));

  const popularServices = popularServicesRaw.map((p) => ({
    serviceId: p.serviceId,
    name: serviceMap[p.serviceId]?.name || 'Unknown Service',
    bookingsCount: p._count.serviceId,
    revenue: Number(p._sum.finalAmount || 0),
  }));

  const bookingAnalytics = statusBreakdownRaw.map((item) => ({
    status: item.status,
    count: item._count.status,
  }));

  return {
    metrics: {
      totalBookings,
      todaysBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      totalCustomers,
      totalStaff,
      totalRevenue: Number(totalRevenueAgg._sum.amount || 0),
      dailyRevenue: Number(dailyRevenueAgg._sum.amount || 0),
      monthlyRevenue: Number(monthlyRevenueAgg._sum.amount || 0),
      activeCoupons: couponAgg._count.id,
      couponRedemptions: couponAgg._sum.usedCount || 0,
    },
    popularServices,
    recentAppointments,
    bookingAnalytics,
  };
};

module.exports = { getDashboardOverview };
