const jwt = require('jsonwebtoken');
const env = require('../config/env');
const prisma = require('../config/database');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Verifies Bearer JWT access token and attaches req.user = { id, actorType, role, email, fullName }
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please provide a valid Bearer token.', 401);
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.accessSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Access token expired. Please refresh your session.', 401);
    }
    throw new AppError('Invalid access token.', 401);
  }

  if (decoded.actorType === 'ADMIN') {
    const admin = await prisma.adminUser.findUnique({
      where: { id: decoded.sub },
      select: { id: true, fullName: true, email: true, role: true, isActive: true, passwordChangedAt: true },
    });
    if (!admin || !admin.isActive) {
      throw new AppError('Admin account is inactive or no longer exists.', 401);
    }
    if (admin.passwordChangedAt && decoded.iat * 1000 < admin.passwordChangedAt.getTime()) {
      throw new AppError('Password was recently changed. Please log in again.', 401);
    }
    req.user = {
      id: admin.id,
      actorType: 'ADMIN',
      role: admin.role,
      email: admin.email,
      fullName: admin.fullName,
    };
  } else if (decoded.actorType === 'STAFF') {
    const staff = await prisma.staffMember.findUnique({
      where: { id: decoded.sub },
      select: { id: true, fullName: true, email: true, isActive: true, passwordChangedAt: true },
    });
    if (!staff || !staff.isActive) {
      throw new AppError('Staff account is inactive or no longer exists.', 401);
    }
    if (staff.passwordChangedAt && decoded.iat * 1000 < staff.passwordChangedAt.getTime()) {
      throw new AppError('Password was recently changed. Please log in again.', 401);
    }
    req.user = {
      id: staff.id,
      actorType: 'STAFF',
      role: 'STAFF',
      email: staff.email,
      fullName: staff.fullName,
    };
  } else {
    throw new AppError('Invalid token actor type.', 401);
  }

  next();
});

/**
 * Optional authentication for public endpoints that behave differently for staff/admins.
 */
const optionalAuth = async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, _res, next);
};

module.exports = { authenticate, optionalAuth };
