/**
 * Convert "HH:mm" into total minutes from midnight.
 */
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Convert minutes from midnight to "HH:mm".
 */
const minutesToTime = (totalMinutes) => {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/**
 * Combine YYYY-MM-DD and HH:mm into a UTC Date representing that wall-clock slot.
 */
const combineDateAndTime = (dateStr, timeStr) => {
  return new Date(`${dateStr}T${timeStr}:00.000Z`);
};

/**
 * Parse YYYY-MM-DD to a Date at 00:00:00.000Z for Prisma @db.Date comparisons.
 */
const parseDateOnly = (dateStr) => {
  return new Date(`${dateStr}T00:00:00.000Z`);
};

/**
 * Get day of week (0 = Sunday .. 6 = Saturday) for YYYY-MM-DD in UTC.
 */
const getDayOfWeek = (dateStr) => {
  return parseDateOnly(dateStr).getUTCDay();
};

module.exports = {
  timeToMinutes,
  minutesToTime,
  combineDateAndTime,
  parseDateOnly,
  getDayOfWeek,
};
