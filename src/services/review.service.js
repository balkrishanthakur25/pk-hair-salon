const prisma = require('../config/database');
const AppError = require('../utils/AppError');

const createReview = async ({ appointmentId, rating, comment }) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { review: true },
  });

  if (!appointment) throw new AppError('Appointment not found.', 404);
  if (appointment.status !== 'COMPLETED') {
    throw new AppError('Reviews can only be submitted for completed appointments.', 400);
  }
  if (appointment.review) {
    throw new AppError('A review has already been submitted for this appointment.', 409);
  }

  return prisma.customerReview.create({
    data: {
      appointmentId,
      customerId: appointment.customerId,
      staffId: appointment.staffId,
      rating,
      comment: comment || null,
    },
  });
};

const listReviews = async ({ publishedOnly = true, staffId, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const where = {};
  if (publishedOnly) where.isPublished = true;
  if (staffId) where.staffId = staffId;

  const [items, total] = await Promise.all([
    prisma.customerReview.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        customer: { select: { id: true, fullName: true } },
        staff: { select: { id: true, fullName: true } },
      },
    }),
    prisma.customerReview.count({ where }),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const replyToReview = async (id, { adminReply, isPublished }) => {
  const existing = await prisma.customerReview.findUnique({ where: { id } });
  if (!existing) throw new AppError('Review not found.', 404);

  return prisma.customerReview.update({
    where: { id },
    data: {
      adminReply: adminReply !== undefined ? adminReply : existing.adminReply,
      isPublished: isPublished !== undefined ? isPublished : existing.isPublished,
    },
  });
};

module.exports = { createReview, listReviews, replyToReview };
