const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { hashToken, generateSecureToken } = require('../utils/crypto');
const { logAudit } = require('./audit.service');
const emailService = require('./email.service');
const logger = require('../config/logger');

const signAccessToken = ({ id, actorType, role, email }) => {
  return jwt.sign({ sub: id, actorType, role, email }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
};

const signRefreshToken = ({ id, actorType }) => {
  return jwt.sign({ sub: id, actorType, jti: generateSecureToken(12) }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
};

const computeRefreshExpiry = () => {
  const days = 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

const createSessionTokens = async ({ user, actorType, role, reqMeta }) => {
  const accessToken = signAccessToken({ id: user.id, actorType, role, email: user.email });
  const refreshToken = signRefreshToken({ id: user.id, actorType });
  const refreshTokenHash = hashToken(refreshToken);

  await prisma.userSession.create({
    data: {
      actorType,
      adminUserId: actorType === 'ADMIN' ? user.id : null,
      staffMemberId: actorType === 'STAFF' ? user.id : null,
      refreshTokenHash,
      ipAddress: reqMeta?.ipAddress || null,
      userAgent: reqMeta?.userAgent || null,
      expiresAt: computeRefreshExpiry(),
    },
  });

  return { accessToken, refreshToken };
};

const loginAdmin = async ({ email, password, reqMeta }) => {
  const admin = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  if (!admin || !admin.isActive) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isValid = await bcrypt.compare(password, admin.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  const tokens = await createSessionTokens({
    user: admin,
    actorType: 'ADMIN',
    role: admin.role,
    reqMeta,
  });

  await logAudit({
    actorType: 'ADMIN',
    actorId: admin.id,
    action: 'ADMIN_LOGIN',
    entityType: 'AdminUser',
    entityId: admin.id,
    ipAddress: reqMeta?.ipAddress,
    userAgent: reqMeta?.userAgent,
  });

  return {
    user: {
      id: admin.id,
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
      actorType: 'ADMIN',
    },
    ...tokens,
  };
};

const loginStaff = async ({ email, password, reqMeta }) => {
  const staff = await prisma.staffMember.findUnique({ where: { email: email.toLowerCase() } });
  if (!staff || !staff.isActive) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isValid = await bcrypt.compare(password, staff.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  await prisma.staffMember.update({
    where: { id: staff.id },
    data: { lastLoginAt: new Date() },
  });

  const tokens = await createSessionTokens({
    user: staff,
    actorType: 'STAFF',
    role: 'STAFF',
    reqMeta,
  });

  await logAudit({
    actorType: 'STAFF',
    actorId: staff.id,
    action: 'STAFF_LOGIN',
    entityType: 'StaffMember',
    entityId: staff.id,
    ipAddress: reqMeta?.ipAddress,
    userAgent: reqMeta?.userAgent,
  });

  return {
    user: {
      id: staff.id,
      fullName: staff.fullName,
      email: staff.email,
      role: 'STAFF',
      actorType: 'STAFF',
    },
    ...tokens,
  };
};

const refreshSession = async ({ refreshToken, reqMeta }) => {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, env.jwt.refreshSecret);
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const tokenHash = hashToken(refreshToken);
  const session = await prisma.userSession.findUnique({
    where: { refreshTokenHash: tokenHash },
    include: { adminUser: true, staffMember: true },
  });

  if (!session || session.isRevoked || session.expiresAt < new Date()) {
    throw new AppError('Session has been revoked or expired. Please log in again.', 401);
  }

  // Rotate refresh token
  await prisma.userSession.update({
    where: { id: session.id },
    data: { isRevoked: true },
  });

  if (session.actorType === 'ADMIN' && session.adminUser?.isActive) {
    const tokens = await createSessionTokens({
      user: session.adminUser,
      actorType: 'ADMIN',
      role: session.adminUser.role,
      reqMeta,
    });
    return tokens;
  }

  if (session.actorType === 'STAFF' && session.staffMember?.isActive) {
    const tokens = await createSessionTokens({
      user: session.staffMember,
      actorType: 'STAFF',
      role: 'STAFF',
      reqMeta,
    });
    return tokens;
  }

  throw new AppError('Account is inactive.', 401);
};

const logout = async ({ refreshToken, user, reqMeta }) => {
  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    await prisma.userSession.updateMany({
      where: { refreshTokenHash: tokenHash },
      data: { isRevoked: true },
    });
  } else if (user) {
    await prisma.userSession.updateMany({
      where: user.actorType === 'ADMIN' ? { adminUserId: user.id } : { staffMemberId: user.id },
      data: { isRevoked: true },
    });
  }

  if (user) {
    await logAudit({
      actorType: user.actorType,
      actorId: user.id,
      action: 'LOGOUT',
      entityType: user.actorType === 'ADMIN' ? 'AdminUser' : 'StaffMember',
      entityId: user.id,
      ipAddress: reqMeta?.ipAddress,
      userAgent: reqMeta?.userAgent,
    });
  }
};

const forgotPassword = async ({ email, actorType = 'ADMIN' }) => {
  const normalizedEmail = email.toLowerCase();
  const user =
    actorType === 'ADMIN'
      ? await prisma.adminUser.findUnique({ where: { email: normalizedEmail } })
      : await prisma.staffMember.findUnique({ where: { email: normalizedEmail } });

  // Always return neutral response to prevent email enumeration
  if (!user || !user.isActive) {
    return { message: 'If an account exists with this email, a password reset link has been issued.' };
  }

  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + env.passwordResetExpiresMinutes * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      actorType,
      adminUserId: actorType === 'ADMIN' ? user.id : null,
      staffMemberId: actorType === 'STAFF' ? user.id : null,
      tokenHash,
      expiresAt,
    },
  });

  await emailService.sendPasswordResetEmail({
    to: normalizedEmail,
    fullName: user.fullName,
    resetToken: rawToken,
  });

  if (env.nodeEnv !== 'production') {
    logger.info('Password reset token generated (non-production)', { email: normalizedEmail, expiresAt });
  }

  return {
    message: 'If an account exists with this email, a password reset link has been issued.',
    ...(env.nodeEnv === 'test' ? { resetToken: rawToken } : {}),
  };
};

const resetPassword = async ({ token, newPassword }) => {
  const tokenHash = hashToken(token);
  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!resetRecord || resetRecord.usedAt || resetRecord.expiresAt < new Date()) {
    throw new AppError('Invalid or expired password reset token.', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    if (resetRecord.actorType === 'ADMIN' && resetRecord.adminUserId) {
      await tx.adminUser.update({
        where: { id: resetRecord.adminUserId },
        data: { passwordHash, passwordChangedAt: now },
      });
      await tx.userSession.updateMany({
        where: { adminUserId: resetRecord.adminUserId },
        data: { isRevoked: true },
      });
    } else if (resetRecord.actorType === 'STAFF' && resetRecord.staffMemberId) {
      await tx.staffMember.update({
        where: { id: resetRecord.staffMemberId },
        data: { passwordHash, passwordChangedAt: now },
      });
      await tx.userSession.updateMany({
        where: { staffMemberId: resetRecord.staffMemberId },
        data: { isRevoked: true },
      });
    }

    await tx.passwordResetToken.update({
      where: { id: resetRecord.id },
      data: { usedAt: now },
    });
  });

  await logAudit({
    actorType: resetRecord.actorType,
    actorId: resetRecord.adminUserId || resetRecord.staffMemberId,
    action: 'PASSWORD_RESET',
    entityType: resetRecord.actorType === 'ADMIN' ? 'AdminUser' : 'StaffMember',
    entityId: resetRecord.adminUserId || resetRecord.staffMemberId,
  });

  return { message: 'Password has been reset successfully. Please log in with your new password.' };
};

const changePassword = async ({ user, currentPassword, newPassword }) => {
  const account =
    user.actorType === 'ADMIN'
      ? await prisma.adminUser.findUnique({ where: { id: user.id } })
      : await prisma.staffMember.findUnique({ where: { id: user.id } });

  if (!account) throw new AppError('Account not found.', 404);

  const isMatch = await bcrypt.compare(currentPassword, account.passwordHash);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    if (user.actorType === 'ADMIN') {
      await tx.adminUser.update({
        where: { id: user.id },
        data: { passwordHash, passwordChangedAt: now },
      });
      await tx.userSession.updateMany({
        where: { adminUserId: user.id },
        data: { isRevoked: true },
      });
    } else {
      await tx.staffMember.update({
        where: { id: user.id },
        data: { passwordHash, passwordChangedAt: now },
      });
      await tx.userSession.updateMany({
        where: { staffMemberId: user.id },
        data: { isRevoked: true },
      });
    }
  });

  await logAudit({
    actorType: user.actorType,
    actorId: user.id,
    action: 'PASSWORD_CHANGE',
    entityType: user.actorType === 'ADMIN' ? 'AdminUser' : 'StaffMember',
    entityId: user.id,
  });

  return { message: 'Password changed successfully. All active sessions have been revoked.' };
};

const revokeSessionById = async (user, sessionId) => {
  const where = {
    id: sessionId,
    ...(user.actorType === 'ADMIN' ? { adminUserId: user.id } : { staffMemberId: user.id }),
  };
  const session = await prisma.userSession.findFirst({ where });
  if (!session) throw new AppError('Session not found.', 404);

  await prisma.userSession.update({
    where: { id: sessionId },
    data: { isRevoked: true },
  });

  return { message: 'Session revoked successfully.' };
};

const getActiveSessions = async (user) => {
  const where = user.actorType === 'ADMIN' ? { adminUserId: user.id } : { staffMemberId: user.id };
  return prisma.userSession.findMany({
    where: { ...where, isRevoked: false, expiresAt: { gt: new Date() } },
    select: { id: true, userAgent: true, ipAddress: true, createdAt: true, expiresAt: true },
    orderBy: { createdAt: 'desc' },
  });
};

const normalizeCustomerPhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

const registerCustomer = async ({ fullName, phone, email, password }) => {
  const cleanPhone = normalizeCustomerPhone(phone);
  const existing = await prisma.customer.findUnique({ where: { phone: cleanPhone } });
  if (existing) {
    throw new AppError('This mobile number is already registered. Please log in instead.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let customer;
  try {
    customer = await prisma.customer.create({
      data: {
        fullName: fullName.trim().toUpperCase(),
        phone: cleanPhone,
        email: email && email.trim() ? email.trim().toLowerCase() : null,
        passwordHash,
      },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        loyaltyPoints: true,
        totalVisits: true,
        createdAt: true,
      },
    });
  } catch (err) {
    if (err?.code === 'P2002') {
      throw new AppError('This mobile number or email is already registered. Please log in instead.', 409);
    }
    throw err;
  }

  const accessToken = signAccessToken({
    id: customer.id,
    actorType: 'CUSTOMER',
    role: 'CUSTOMER',
    email: customer.email,
  });

  return { customer, accessToken };
};

const checkCustomerPhone = async ({ phone }) => {
  const cleanPhone = normalizeCustomerPhone(phone);
  const customer = await prisma.customer.findUnique({
    where: { phone: cleanPhone },
    select: { id: true, isActive: true },
  });
  return {
    exists: Boolean(customer && customer.isActive),
  };
};

const loginCustomer = async ({ phone, password }) => {
  const cleanPhone = normalizeCustomerPhone(phone);
  const customer = await prisma.customer.findUnique({ where: { phone: cleanPhone } });
  if (!customer || !customer.isActive || !customer.passwordHash) {
    throw new AppError('No account found. Please create your account.', 404);
  }

  const isValid = await bcrypt.compare(password, customer.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid mobile number or password.', 401);
  }

  await prisma.customer.update({
    where: { id: customer.id },
    data: { lastVisitAt: new Date() },
  });

  const accessToken = signAccessToken({
    id: customer.id,
    actorType: 'CUSTOMER',
    role: 'CUSTOMER',
    email: customer.email,
  });

  return {
    customer: {
      id: customer.id,
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      loyaltyPoints: customer.loyaltyPoints,
      totalVisits: customer.totalVisits,
    },
    accessToken,
  };
};

module.exports = {
  loginAdmin,
  loginStaff,
  registerCustomer,
  checkCustomerPhone,
  loginCustomer,
  refreshSession,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  getActiveSessions,
  revokeSessionById,
};
