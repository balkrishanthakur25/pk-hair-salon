const express = require('express');
const serviceController = require('../controllers/service.controller');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');
const { uploadServiceImage } = require('../config/upload');
const { createServiceSchema, createCategorySchema } = require('../validators/schemas');

const router = express.Router();

// Public catalog endpoints
router.get('/categories', serviceController.listCategories);
router.get('/', serviceController.listServices);
router.get('/:id', serviceController.getService);

// Admin service management
router.post('/categories', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(createCategorySchema), serviceController.createCategory);
router.patch('/categories/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), serviceController.updateCategory);

router.post('/', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), validate(createServiceSchema), serviceController.createService);
router.patch('/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), serviceController.updateService);
router.post(
  '/:id/image',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER'),
  uploadServiceImage.single('image'),
  serviceController.uploadImage
);
router.delete('/:id', authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER'), serviceController.deleteOrDisableService);

module.exports = router;
