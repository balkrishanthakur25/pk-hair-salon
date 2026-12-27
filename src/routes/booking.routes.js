const express = require('express');
const bookingController = require('../controllers/booking.controller');
const validate = require('../middleware/validate');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');
const {
  createBookingSchema,
  updateBookingStatusSchema,
  rescheduleBookingSchema,
  cancelBookingSchema,
} = require('../validators/schemas');

const router = express.Router();

/**
 * @openapi
 * /bookings/slots:
 *   get:
 *     tags: [Bookings]
 *     summary: Get real-time available time slots for a barber and service
 *     security: []
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema: { type: string, example: '2026-12-26' }
 *       - in: query
 *         name: serviceId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: staffId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Available slots returned }
 */
router.get('/slots', bookingController.getAvailableSlots);

/**
 * @openapi
 * /bookings:
 *   post:
 *     tags: [Bookings]
 *     summary: Create a new booking (Website, WhatsApp, or Walk-in) with Serializable conflict protection
 *     security: []
 *     responses:
 *       201: { description: Appointment booked }
 *       409: { description: Time slot conflict / double-booking prevented }
 */
router.post('/', optionalAuth, validate(createBookingSchema), bookingController.createBooking);

router.get('/', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST', 'STAFF'), bookingController.listBookings);
router.get('/:idOrCode', optionalAuth, bookingController.getBooking);

router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST', 'STAFF'),
  validate(updateBookingStatusSchema),
  bookingController.updateStatus
);

/**
 * @openapi
 * /bookings/{id}/reschedule:
 *   patch:
 *     tags: [Bookings]
 *     summary: Reschedule an appointment to a new date/time/barber
 *     responses:
 *       200: { description: Appointment rescheduled }
 *       409: { description: Scheduling conflict }
 */
router.patch(
  '/:id/reschedule',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST', 'STAFF'),
  validate(rescheduleBookingSchema),
  bookingController.reschedule
);

/**
 * @openapi
 * /bookings/{id}/cancel:
 *   post:
 *     tags: [Bookings]
 *     summary: Cancel an appointment and trigger cancellation notification
 *     responses:
 *       200: { description: Appointment cancelled }
 */
router.post(
  '/:id/cancel',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST', 'STAFF'),
  validate(cancelBookingSchema),
  bookingController.cancel
);

module.exports = router;
