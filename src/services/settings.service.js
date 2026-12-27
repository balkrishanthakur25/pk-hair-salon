const prisma = require('../config/database');
const AppError = require('../utils/AppError');
const { logAudit } = require('./audit.service');

const getBusinessSettings = async () => {
  const records = await prisma.businessSetting.findMany();
  const settings = {};
  for (const r of records) {
    settings[r.key] = r.value;
  }
  return settings;
};

const upsertBusinessSetting = async (key, value, actor) => {
  const updated = await prisma.businessSetting.upsert({
    where: { key },
    update: { value, updatedBy: actor?.id || null },
    create: { key, value, updatedBy: actor?.id || null },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'UPDATE_BUSINESS_SETTING',
    entityType: 'BusinessSetting',
    entityId: updated.id,
    newData: { key, value },
  });

  return updated;
};

const getSalonWorkingHours = async () => {
  return prisma.salonWorkingHour.findMany({ orderBy: { dayOfWeek: 'asc' } });
};

const updateSalonWorkingHours = async (hoursList, actor) => {
  await prisma.$transaction(async (tx) => {
    for (const item of hoursList) {
      await tx.salonWorkingHour.upsert({
        where: { dayOfWeek: item.dayOfWeek },
        update: {
          openTime: item.openTime,
          closeTime: item.closeTime,
          breakStart: item.breakStart || null,
          breakEnd: item.breakEnd || null,
          isClosed: item.isClosed,
        },
        create: {
          dayOfWeek: item.dayOfWeek,
          openTime: item.openTime,
          closeTime: item.closeTime,
          breakStart: item.breakStart || null,
          breakEnd: item.breakEnd || null,
          isClosed: item.isClosed,
        },
      });
    }
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'UPDATE_WORKING_HOURS',
    entityType: 'SalonWorkingHour',
  });

  return getSalonWorkingHours();
};

const listHolidays = async () => {
  return prisma.salonHoliday.findMany({ orderBy: { date: 'asc' } });
};

const createHoliday = async ({ date, name, description }, actor) => {
  const holiday = await prisma.salonHoliday.create({
    data: {
      date: new Date(`${date}T00:00:00.000Z`),
      name,
      description: description || null,
    },
  });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'CREATE_HOLIDAY',
    entityType: 'SalonHoliday',
    entityId: holiday.id,
    newData: { date, name },
  });

  return holiday;
};

const deleteHoliday = async (id, actor) => {
  const existing = await prisma.salonHoliday.findUnique({ where: { id } });
  if (!existing) throw new AppError('Holiday not found.', 404);

  await prisma.salonHoliday.delete({ where: { id } });

  await logAudit({
    actorType: actor?.actorType || 'ADMIN',
    actorId: actor?.id,
    action: 'DELETE_HOLIDAY',
    entityType: 'SalonHoliday',
    entityId: id,
  });

  return { message: 'Holiday removed successfully.' };
};

module.exports = {
  getBusinessSettings,
  upsertBusinessSetting,
  getSalonWorkingHours,
  updateSalonWorkingHours,
  listHolidays,
  createHoliday,
  deleteHoliday,
};
