const prisma = require('../config/database');
const logger = require('../config/logger');

const logAudit = async ({
  actorType = 'SYSTEM',
  actorId = null,
  action,
  entityType,
  entityId = null,
  ipAddress = null,
  userAgent = null,
  previousData = null,
  newData = null,
}) => {
  try {
    await prisma.auditLog.create({
      data: {
        actorType,
        actorId,
        action,
        entityType,
        entityId,
        ipAddress,
        userAgent,
        previousData: previousData || undefined,
        newData: newData || undefined,
      },
    });
  } catch (err) {
    // Audit logging must never crash the primary transaction/request
    logger.error('Failed to write audit log', { action, entityType, error: err.message });
  }
};

const getAuditLogs = async ({ page = 1, limit = 25, entityType, actorType }) => {
  const skip = (page - 1) * limit;
  const where = {};
  if (entityType) where.entityType = entityType;
  if (actorType) where.actorType = actorType;

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = { logAudit, getAuditLogs };
