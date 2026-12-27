const express = require('express');
const authRoutes = require('./auth.routes');
const bookingRoutes = require('./booking.routes');
const customerRoutes = require('./customer.routes');
const staffRoutes = require('./staff.routes');
const serviceRoutes = require('./service.routes');
const paymentRoutes = require('./payment.routes');
const whatsappRoutes = require('./whatsapp.routes');
const adminRoutes = require('./admin.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/bookings', bookingRoutes);
router.use('/customers', customerRoutes);
router.use('/staff', staffRoutes);
router.use('/services', serviceRoutes);
router.use('/payments', paymentRoutes);
router.use('/whatsapp', whatsappRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
