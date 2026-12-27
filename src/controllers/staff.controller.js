const staffService = require('../services/staff.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const createStaff = asyncHandler(async (req, res) => {
  const staff = await staffService.createStaff(req.body, req.user);
  return sendSuccess(res, 201, 'Staff member created successfully.', staff);
});

const listStaff = asyncHandler(async (req, res) => {
  const activeOnly = req.query.activeOnly === 'true';
  const staff = await staffService.listStaff({ activeOnly });
  return sendSuccess(res, 200, 'Staff members fetched.', staff);
});

const getStaff = asyncHandler(async (req, res) => {
  const staff = await staffService.getStaffById(req.params.id);
  return sendSuccess(res, 200, 'Staff member details fetched.', staff);
});

const updateStaff = asyncHandler(async (req, res) => {
  const staff = await staffService.updateStaff(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Staff member updated.', staff);
});

const removeStaff = asyncHandler(async (req, res) => {
  const result = await staffService.removeStaff(req.params.id, req.user);
  return sendSuccess(res, 200, result.message);
});

const assignServices = asyncHandler(async (req, res) => {
  const staff = await staffService.assignServices(req.params.id, req.body.serviceIds, req.user);
  return sendSuccess(res, 200, 'Services assigned to staff member.', staff);
});

const updateAvailability = asyncHandler(async (req, res) => {
  const availability = await staffService.updateAvailability(req.params.id, req.body.availabilities, req.user);
  return sendSuccess(res, 200, 'Staff availability updated.', availability);
});

const addTimeOff = asyncHandler(async (req, res) => {
  const timeOff = await staffService.addTimeOff(req.params.id, req.body);
  return sendSuccess(res, 201, 'Staff time-off recorded.', timeOff);
});

const getStaffBookings = asyncHandler(async (req, res) => {
  const { date, status, page, limit } = req.query;
  const result = await staffService.getStaffBookings(req.params.id, {
    date,
    status,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Staff bookings fetched.', result.items, result.meta);
});

const getStaffPerformance = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const perf = await staffService.getStaffPerformance(req.params.id, { startDate, endDate });
  return sendSuccess(res, 200, 'Staff performance fetched.', perf);
});

module.exports = {
  createStaff,
  listStaff,
  getStaff,
  updateStaff,
  removeStaff,
  assignServices,
  updateAvailability,
  addTimeOff,
  getStaffBookings,
  getStaffPerformance,
};
