const prisma = require('../config/database');
const AppError = require('../utils/AppError');

const createCoupon = async (data) => {
  return prisma.offerCoupon.create({
    data: {
      code: data.code.toUpperCase().trim(),
      title: data.title,
      description: data.description || null,
      discountType: data.discountType,
      discountValue: data.discountValue,
      minOrderAmount: data.minOrderAmount ?? 0,
      maxDiscountAmount: data.maxDiscountAmount ?? null,
      validFrom: new Date(data.validFrom),
      validUntil: new Date(data.validUntil),
      usageLimit: data.usageLimit ?? null,
      isActive: data.isActive ?? true,
    },
  });
};

const listCoupons = async ({ activeOnly = false }) => {
  const now = new Date();
  const where = activeOnly
    ? { isActive: true, validFrom: { lte: now }, validUntil: { gte: now } }
    : {};
  return prisma.offerCoupon.findMany({ where, orderBy: { createdAt: 'desc' } });
};

const validateAndCalculateDiscount = async (code, orderAmount, db = prisma) => {
  const coupon = await db.offerCoupon.findUnique({
    where: { code: code.toUpperCase().trim() },
  });

  const now = new Date();
  if (!coupon || !coupon.isActive || coupon.validFrom > now || coupon.validUntil < now) {
    throw new AppError('Coupon code is invalid or expired.', 400);
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('Coupon usage limit has been reached.', 400);
  }
  if (Number(orderAmount) < Number(coupon.minOrderAmount)) {
    throw new AppError(`Minimum order amount of ${coupon.minOrderAmount} is required for this coupon.`, 400);
  }

  let discount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discount = (Number(orderAmount) * Number(coupon.discountValue)) / 100;
    if (coupon.maxDiscountAmount !== null) {
      discount = Math.min(discount, Number(coupon.maxDiscountAmount));
    }
  } else {
    discount = Math.min(Number(coupon.discountValue), Number(orderAmount));
  }

  return { coupon, discountAmount: Number(discount.toFixed(2)) };
};

const updateCoupon = async (id, data) => {
  const existing = await prisma.offerCoupon.findUnique({ where: { id } });
  if (!existing) throw new AppError('Coupon not found.', 404);

  return prisma.offerCoupon.update({
    where: { id },
    data: {
      title: data.title ?? existing.title,
      description: data.description !== undefined ? data.description : existing.description,
      discountValue: data.discountValue ?? existing.discountValue,
      isActive: data.isActive !== undefined ? data.isActive : existing.isActive,
      validUntil: data.validUntil ? new Date(data.validUntil) : existing.validUntil,
    },
  });
};

module.exports = {
  createCoupon,
  listCoupons,
  validateAndCalculateDiscount,
  updateCoupon,
};
