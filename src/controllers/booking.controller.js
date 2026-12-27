const bookingService = require('../services/booking.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.body, req.user || null);
  return sendSuccess(res, 201, 'Appointment booked successfully.', booking);
});

const getAvailableSlots = asyncHandler(async (req, res) => {
  const { date, serviceId, staffId } = req.query;
  const result = await bookingService.getAvailableSlots({ date, serviceId, staffId });
  return sendSuccess(res, 200, 'Available slots fetched.', result);
});

const listBookings = asyncHandler(async (req, res) => {
  const { date, status, staffId, sourceCode, search, page, limit } = req.query;
  const result = await bookingService.listBookings({
    date,
    status,
    staffId,
    sourceCode,
    search,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Appointments fetched.', result.items, result.meta);
});

const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingByIdOrCode(req.params.idOrCode);
  return sendSuccess(res, 200, 'Appointment details fetched.', booking);
});

const updateStatus = asyncHandler(async (req, res) => {
  const updated = await bookingService.updateBookingStatus(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Booking status updated.', updated);
});

const reschedule = asyncHandler(async (req, res) => {
  const updated = await bookingService.rescheduleBooking(req.params.id, req.body, req.user || null);
  return sendSuccess(res, 200, 'Appointment rescheduled successfully.', updated);
});

const cancel = asyncHandler(async (req, res) => {
  const updated = await bookingService.cancelBooking(req.params.id, req.body || {}, req.user || null);
  return sendSuccess(res, 200, 'Appointment cancelled successfully.', updated);
});

module.exports = {
  createBooking,
  getAvailableSlots,
  listBookings,
  getBooking,
  updateStatus,
  reschedule,
  cancel,
};
