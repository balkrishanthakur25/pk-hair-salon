const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const extractMeta = (req) => ({
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'] || null,
});

const adminLogin = asyncHandler(async (req, res) => {
  const result = await authService.loginAdmin({ ...req.body, reqMeta: extractMeta(req) });
  return sendSuccess(res, 200, 'Admin login successful.', result);
});

const staffLogin = asyncHandler(async (req, res) => {
  const result = await authService.loginStaff({ ...req.body, reqMeta: extractMeta(req) });
  return sendSuccess(res, 200, 'Staff login successful.', result);
});

const customerRegister = asyncHandler(async (req, res) => {
  const result = await authService.registerCustomer(req.body);
  return sendSuccess(res, 201, 'Account created successfully.', result);
});

const customerLogin = asyncHandler(async (req, res) => {
  const result = await authService.loginCustomer(req.body);
  return sendSuccess(res, 200, 'Login successful.', result);
});

const customerCheckPhone = asyncHandler(async (req, res) => {
  const result = await authService.checkCustomerPhone(req.body);
  return sendSuccess(res, 200, 'Phone lookup completed.', result);
});

const refresh = asyncHandler(async (req, res) => {
  const tokens = await authService.refreshSession({
    refreshToken: req.body.refreshToken,
    reqMeta: extractMeta(req),
  });
  return sendSuccess(res, 200, 'Session refreshed successfully.', tokens);
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout({
    refreshToken: req.body?.refreshToken,
    user: req.user,
    reqMeta: extractMeta(req),
  });
  return sendSuccess(res, 200, 'Logged out successfully.');
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  return sendSuccess(res, 200, result.message, result.resetToken ? { resetToken: result.resetToken } : null);
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  return sendSuccess(res, 200, result.message);
});

const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword({
    user: req.user,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });
  return sendSuccess(res, 200, result.message);
});

const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Authenticated profile fetched.', req.user);
});

const getSessions = asyncHandler(async (req, res) => {
  const sessions = await authService.getActiveSessions(req.user);
  return sendSuccess(res, 200, 'Active sessions fetched.', sessions);
});

const revokeSession = asyncHandler(async (req, res) => {
  const result = await authService.revokeSessionById(req.user, req.params.sessionId);
  return sendSuccess(res, 200, result.message);
});

module.exports = {
  adminLogin,
  staffLogin,
  customerRegister,
  customerCheckPhone,
  customerLogin,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
  getSessions,
  revokeSession,
};
