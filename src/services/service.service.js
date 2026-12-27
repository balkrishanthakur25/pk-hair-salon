const prisma = require('../config/database');
const AppError = require('../utils/AppError');
const { logAudit } = require('./audit.service');

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Categories
const createCategory = async (data) => {
  return prisma.serviceCategory.create({
    data: {
      name: data.name,
      slug: data.slug || slugify(data.name),
      description: data.description || null,
      displayOrder: data.displayOrder ?? 0,
      isActive: data.isActive ?? true,
    },
  });
};

const listCategories = async ({ activeOnly = false }) => {
  return prisma.serviceCategory.findMany({
    where: activeOnly ? { isActive: true } : {},
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { services: true } } },
  });
};

const updateCategory = async (id, data) => {
  const existing = await prisma.serviceCategory.findUnique({ where: { id } });
  if (!existing) throw new AppError('Service category not found.', 404);

  return prisma.serviceCategory.update({
    where: { id },
    data: {
      name: data.name ?? existing.name,
      description: data.description !== undefined ? data.description : existing.description,
      displayOrder: data.displayOrder !== undefined ? data.displayOrder : existing.displayOrder,
      isActive: data.isActive !== undefined ? data.isActive : existing.isActive,
    },
  });
};

// Services
const createService = async (data, actor) => {
  const category = await prisma.serviceCategory.findUnique({ where: { id: data.categoryId } });
  if (!category) throw new AppError('Service category not found.', 404);

  const service = await prisma.service.create({
    data: {
      categoryId: data.categoryId,
      name: data.name,
      slug: data.slug || `${slugify(data.name)}-${Date.now().toString(36)}`,
      description: data.description || null,
      price: data.price,
      durationMinutes: data.durationMinutes,
      imageUrl: data.imageUrl || null,
      isActive: data.isActive ?? true,
    },
    include: { category: true },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'CREATE_SERVICE',
    entityType: 'Service',
    entityId: service.id,
    newData: { name: service.name, price: service.price },
  });

  return service;
};

const listServices = async ({ categoryId, activeOnly = false }) => {
  const where = {};
  if (categoryId) where.categoryId = categoryId;
  if (activeOnly) where.isActive = true;

  return prisma.service.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
    orderBy: [{ category: { displayOrder: 'asc' } }, { name: 'asc' }],
  });
};

const getServiceById = async (id) => {
  const service = await prisma.service.findUnique({
    where: { id },
    include: {
      category: true,
      staffLinks: { include: { staff: { select: { id: true, fullName: true, avatarUrl: true, isActive: true } } } },
    },
  });
  if (!service) throw new AppError('Service not found.', 404);
  return service;
};

const updateService = async (id, data, actor) => {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) throw new AppError('Service not found.', 404);

  const updated = await prisma.service.update({
    where: { id },
    data: {
      categoryId: data.categoryId ?? existing.categoryId,
      name: data.name ?? existing.name,
      description: data.description !== undefined ? data.description : existing.description,
      price: data.price !== undefined ? data.price : existing.price,
      durationMinutes: data.durationMinutes !== undefined ? data.durationMinutes : existing.durationMinutes,
      imageUrl: data.imageUrl !== undefined ? data.imageUrl : existing.imageUrl,
      isActive: data.isActive !== undefined ? data.isActive : existing.isActive,
    },
    include: { category: true },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'UPDATE_SERVICE',
    entityType: 'Service',
    entityId: id,
    previousData: { price: existing.price, isActive: existing.isActive },
    newData: { price: updated.price, isActive: updated.isActive },
  });

  return updated;
};

const deleteOrDisableService = async (id, actor) => {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) throw new AppError('Service not found.', 404);

  const appointmentCount = await prisma.appointment.count({ where: { serviceId: id } });
  if (appointmentCount > 0) {
    // Soft-disable if appointments reference this service
    const disabled = await prisma.service.update({
      where: { id },
      data: { isActive: false },
    });
    await logAudit({
      actorType: actor?.actorType || 'ADMIN',
      actorId: actor?.id,
      action: 'DISABLE_SERVICE',
      entityType: 'Service',
      entityId: id,
    });
    return { disabled: true, service: disabled };
  }

  await prisma.service.delete({ where: { id } });
  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'DELETE_SERVICE',
    entityType: 'Service',
    entityId: id,
  });
  return { deleted: true };
};

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  createService,
  listServices,
  getServiceById,
  updateService,
  deleteOrDisableService,
};
