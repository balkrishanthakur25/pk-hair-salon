const serviceService = require('../services/service.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const createCategory = asyncHandler(async (req, res) => {
  const category = await serviceService.createCategory(req.body);
  return sendSuccess(res, 201, 'Service category created.', category);
});

const listCategories = asyncHandler(async (req, res) => {
  const activeOnly = req.query.activeOnly === 'true';
  const categories = await serviceService.listCategories({ activeOnly });
  return sendSuccess(res, 200, 'Service categories fetched.', categories);
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await serviceService.updateCategory(req.params.id, req.body);
  return sendSuccess(res, 200, 'Service category updated.', category);
});

const createService = asyncHandler(async (req, res) => {
  const service = await serviceService.createService(req.body, req.user);
  return sendSuccess(res, 201, 'Service created successfully.', service);
});

const listServices = asyncHandler(async (req, res) => {
  const { categoryId, activeOnly } = req.query;
  const services = await serviceService.listServices({
    categoryId,
    activeOnly: activeOnly === 'true',
  });
  return sendSuccess(res, 200, 'Services fetched.', services);
});

const getService = asyncHandler(async (req, res) => {
  const service = await serviceService.getServiceById(req.params.id);
  return sendSuccess(res, 200, 'Service fetched.', service);
});

const updateService = asyncHandler(async (req, res) => {
  const service = await serviceService.updateService(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Service updated successfully.', service);
});

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file provided.' });
  }
  const imageUrl = `/uploads/services/${req.file.filename}`;
  const service = await serviceService.updateService(req.params.id, { imageUrl }, req.user);
  return sendSuccess(res, 200, 'Service image uploaded.', service);
});

const deleteOrDisableService = asyncHandler(async (req, res) => {
  const result = await serviceService.deleteOrDisableService(req.params.id, req.user);
  return sendSuccess(res, 200, result.disabled ? 'Service disabled.' : 'Service deleted.', result);
});

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  createService,
  listServices,
  getService,
  updateService,
  uploadImage,
  deleteOrDisableService,
};
