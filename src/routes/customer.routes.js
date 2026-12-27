const express = require('express');
const customerController = require('../controllers/customer.controller');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');
const { createCustomerSchema, updateCustomerSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'RECEPTIONIST'));

/**
 * @openapi
 * /customers:
 *   post:
 *     tags: [Customers]
 *     summary: Create a new customer
 *     responses:
 *       201: { description: Customer created }
 *       409: { description: Phone number already exists }
 */
router.post('/', validate(createCustomerSchema), customerController.createCustomer);
router.get('/', customerController.listCustomers);
router.get('/:id', customerController.getCustomer);
router.patch('/:id', validate(updateCustomerSchema), customerController.updateCustomer);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'MANAGER'), customerController.deleteCustomer);
router.get('/:id/history', customerController.getHistory);
router.get('/:id/payments', customerController.getPaymentHistory);

module.exports = router;
