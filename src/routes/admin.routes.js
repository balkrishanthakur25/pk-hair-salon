const express = require('express');
const adminController = require('../controllers/admin.controller');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');
const {
  createCouponSchema,
  createReviewSchema,
  createHolidaySchema,
  updateWorkingHoursSchema,
} = require('../validators/schemas');

const router = express.Router();

// Public read endpoints for website / brand config
router.get('/settings', adminController.getSettings);
router.get('/working-hours', adminController.getWorkingHours);
router.get('/holidays', adminController.listHolidays);
router.get('/coupons', adminController.listCoupons);
router.get('/reviews', adminController.listReviews);
router.post('/reviews', validate(createReviewSchema), adminController.createReview);

// Admin Dashboard & Analytics
router.get('/dashboard', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST'), adminController.getDashboard);
router.get('/reports/revenue', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.getRevenueReport);
router.get('/reports/services', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.getServiceRevenueReport);
router.get('/reports/staff', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.getStaffPerformanceReport);
router.get('/reports/sources', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.getBookingSourceReport);
router.get('/reports/customer-growth', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.getCustomerGrowthReport);
router.get('/reports/coupons', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.getCouponStatsReport);

// Coupons, Reviews moderation, Settings, Holidays, Notifications, Audit Logs
router.post('/coupons', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(createCouponSchema), adminController.createCoupon);
router.patch('/coupons/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.updateCoupon);
router.patch('/reviews/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.replyReview);
router.put('/settings/:key', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.updateSetting);
router.put('/working-hours', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(updateWorkingHoursSchema), adminController.updateWorkingHours);
router.post('/holidays', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(createHolidaySchema), adminController.createHoliday);
router.delete('/holidays/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.deleteHoliday);

router.get('/notifications', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST'), adminController.listNotifications);
router.post('/notifications/reminders', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.dispatchReminders);
router.post('/notifications/retry', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.retryNotifications);
router.get('/audit-logs', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), adminController.listAuditLogs);

module.exports = router;
