const dashboardService = require('../services/dashboard.service');
const reportService = require('../services/report.service');
const offerService = require('../services/offer.service');
const reviewService = require('../services/review.service');
const settingsService = require('../services/settings.service');
const notificationService = require('../services/notification.service');
const auditService = require('../services/audit.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

// Dashboard
const getDashboard = asyncHandler(async (_req, res) => {
  const data = await dashboardService.getDashboardOverview();
  return sendSuccess(res, 200, 'Dashboard overview fetched.', data);
});

// Reports & Analytics
const getRevenueReport = asyncHandler(async (req, res) => {
  const { period, startDate, endDate } = req.query;
  const data = await reportService.getRevenueSummary({ period, startDate, endDate });
  return sendSuccess(res, 200, 'Revenue report fetched.', data);
});

const getServiceRevenueReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const data = await reportService.getServiceWiseRevenue({ startDate, endDate });
  return sendSuccess(res, 200, 'Service-wise revenue fetched.', data);
});

const getStaffPerformanceReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const data = await reportService.getStaffWisePerformance({ startDate, endDate });
  return sendSuccess(res, 200, 'Staff performance report fetched.', data);
});

const getBookingSourceReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const data = await reportService.getBookingSourceAnalytics({ startDate, endDate });
  return sendSuccess(res, 200, 'Booking source analytics fetched.', data);
});

const getCustomerGrowthReport = asyncHandler(async (req, res) => {
  const months = req.query.months ? parseInt(req.query.months, 10) : 6;
  const data = await reportService.getCustomerGrowth({ months });
  return sendSuccess(res, 200, 'Customer growth report fetched.', data);
});

const getCouponStatsReport = asyncHandler(async (_req, res) => {
  const data = await reportService.getCouponStats();
  return sendSuccess(res, 200, 'Coupon statistics fetched.', data);
});

// Offers & Coupons
const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await offerService.createCoupon(req.body);
  return sendSuccess(res, 201, 'Offer coupon created.', coupon);
});

const listCoupons = asyncHandler(async (req, res) => {
  const coupons = await offerService.listCoupons({ activeOnly: req.query.activeOnly === 'true' });
  return sendSuccess(res, 200, 'Coupons fetched.', coupons);
});

const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await offerService.updateCoupon(req.params.id, req.body);
  return sendSuccess(res, 200, 'Coupon updated.', coupon);
});

// Reviews
const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.body);
  return sendSuccess(res, 201, 'Review submitted. Thank you!', review);
});

const listReviews = asyncHandler(async (req, res) => {
  const { publishedOnly, staffId, page, limit } = req.query;
  const result = await reviewService.listReviews({
    publishedOnly: publishedOnly !== 'false',
    staffId,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Reviews fetched.', result.items, result.meta);
});

const replyReview = asyncHandler(async (req, res) => {
  const review = await reviewService.replyToReview(req.params.id, req.body);
  return sendSuccess(res, 200, 'Review updated.', review);
});

// Business Settings & Working Hours
const getSettings = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getBusinessSettings();
  return sendSuccess(res, 200, 'Business settings fetched.', settings);
});

const updateSetting = asyncHandler(async (req, res) => {
  const updated = await settingsService.upsertBusinessSetting(req.params.key, req.body.value, req.user);
  return sendSuccess(res, 200, 'Business setting updated.', updated);
});

const getWorkingHours = asyncHandler(async (_req, res) => {
  const hours = await settingsService.getSalonWorkingHours();
  return sendSuccess(res, 200, 'Salon working hours fetched.', hours);
});

const updateWorkingHours = asyncHandler(async (req, res) => {
  const hours = await settingsService.updateSalonWorkingHours(req.body.hours, req.user);
  return sendSuccess(res, 200, 'Salon working hours updated.', hours);
});

const listHolidays = asyncHandler(async (_req, res) => {
  const holidays = await settingsService.listHolidays();
  return sendSuccess(res, 200, 'Salon holidays fetched.', holidays);
});

const createHoliday = asyncHandler(async (req, res) => {
  const holiday = await settingsService.createHoliday(req.body, req.user);
  return sendSuccess(res, 201, 'Salon holiday created.', holiday);
});

const deleteHoliday = asyncHandler(async (req, res) => {
  const result = await settingsService.deleteHoliday(req.params.id, req.user);
  return sendSuccess(res, 200, result.message);
});

// Notifications & Reminders
const listNotifications = asyncHandler(async (req, res) => {
  const { channel, status, eventType, page, limit } = req.query;
  const result = await notificationService.listNotifications({
    channel,
    status,
    eventType,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Notifications fetched.', result.items, result.meta);
});

const dispatchReminders = asyncHandler(async (req, res) => {
  const hours = req.body?.windowHours || 2;
  const result = await notificationService.dispatchUpcomingReminders(hours);
  return sendSuccess(res, 200, 'Appointment reminders processed.', result);
});

const retryNotifications = asyncHandler(async (_req, res) => {
  const result = await notificationService.retryFailedNotifications();
  return sendSuccess(res, 200, 'Failed notifications retried.', result);
});

// Audit Logs
const listAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, entityType, actorType } = req.query;
  const result = await auditService.getAuditLogs({
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 25,
    entityType,
    actorType,
  });
  return sendSuccess(res, 200, 'Audit logs fetched.', result.items, result.meta);
});

module.exports = {
  getDashboard,
  getRevenueReport,
  getServiceRevenueReport,
  getStaffPerformanceReport,
  getBookingSourceReport,
  getCustomerGrowthReport,
  getCouponStatsReport,
  createCoupon,
  listCoupons,
  updateCoupon,
  createReview,
  listReviews,
  replyReview,
  getSettings,
  updateSetting,
  getWorkingHours,
  updateWorkingHours,
  listHolidays,
  createHoliday,
  deleteHoliday,
  listNotifications,
  dispatchReminders,
  retryNotifications,
  listAuditLogs,
};
