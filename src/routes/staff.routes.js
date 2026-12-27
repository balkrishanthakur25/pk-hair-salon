const express = require('express');
const staffController = require('../controllers/staff.controller');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles, authorizeSelfOrRoles } = require('../middleware/rbac');
const {
  createStaffSchema,
  updateStaffSchema,
  assignStaffServicesSchema,
  updateStaffAvailabilitySchema,
  addStaffTimeOffSchema,
} = require('../validators/schemas');

const router = express.Router();

// Public list of active barbers for website booking
router.get('/', staffController.listStaff);
router.get('/:id', staffController.getStaff);

// Protected staff & admin endpoints
router.post('/', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(createStaffSchema), staffController.createStaff);
router.patch('/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(updateStaffSchema), staffController.updateStaff);
router.delete('/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), staffController.removeStaff);
router.put('/:id/services', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(assignStaffServicesSchema), staffController.assignServices);

// Staff can manage their own availability, time-off, bookings, and performance; Admins can manage all
router.put(
  '/:id/availability',
  authenticate,
  authorizeSelfOrRoles('id', 'SUPER_ADMIN', 'MANAGER'),
  validate(updateStaffAvailabilitySchema),
  staffController.updateAvailability
);
router.post(
  '/:id/time-off',
  authenticate,
  authorizeSelfOrRoles('id', 'SUPER_ADMIN', 'MANAGER'),
  validate(addStaffTimeOffSchema),
  staffController.addTimeOff
);
router.get(
  '/:id/bookings',
  authenticate,
  authorizeSelfOrRoles('id', 'SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST'),
  staffController.getStaffBookings
);
router.get(
  '/:id/performance',
  authenticate,
  authorizeSelfOrRoles('id', 'SUPER_ADMIN', 'MANAGER'),
  staffController.getStaffPerformance
);

module.exports = router;
