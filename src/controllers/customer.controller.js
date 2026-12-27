const customerService = require('../services/customer.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const createCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.createCustomer(req.body, req.user);
  return sendSuccess(res, 201, 'Customer created successfully.', customer);
});

const listCustomers = asyncHandler(async (req, res) => {
  const { search, page, limit } = req.query;
  const result = await customerService.listCustomers({
    search,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Customers fetched.', result.items, result.meta);
});

const getCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomerById(req.params.id);
  return sendSuccess(res, 200, 'Customer details fetched.', customer);
});

const updateCustomer = asyncHandler(async (req, res) => {
  const updated = await customerService.updateCustomer(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Customer updated successfully.', updated);
});

const deleteCustomer = asyncHandler(async (req, res) => {
  const result = await customerService.deleteCustomer(req.params.id, req.user);
  return sendSuccess(res, 200, result.deactivated ? 'Customer deactivated.' : 'Customer deleted.', result);
});

const getHistory = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await customerService.getCustomerBookingHistory(req.params.id, {
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Customer booking history fetched.', result.items, result.meta);
});

const getPaymentHistory = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await customerService.getCustomerPaymentHistory(req.params.id, {
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });
  return sendSuccess(res, 200, 'Customer payment history fetched.', result.items, result.meta);
});

module.exports = {
  createCustomer,
  listCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  getHistory,
  getPaymentHistory,
};
