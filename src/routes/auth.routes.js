const express = require('express');
const authController = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');
const {
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  customerRegisterSchema,
  customerCheckPhoneSchema,
  customerLoginSchema,
} = require('../validators/schemas');

const router = express.Router();

/**
 * @openapi
 * /auth/admin/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Admin login (returns access & refresh JWT tokens)
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 6 }
 *     responses:
 *       200: { description: Login successful }
 *       401: { description: Invalid email or password }
 */
router.post('/admin/login', authRateLimiter, validate(loginSchema), authController.adminLogin);

/**
 * @openapi
 * /auth/staff/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Staff/Barber login
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 6 }
 *     responses:
 *       200: { description: Login successful }
 *       401: { description: Invalid email or password }
 */
router.post('/staff/login', authRateLimiter, validate(loginSchema), authController.staffLogin);
router.post('/customer/register', authRateLimiter, validate(customerRegisterSchema), authController.customerRegister);
router.post('/customer/check-phone', authRateLimiter, validate(customerCheckPhoneSchema), authController.customerCheckPhone);
router.post('/customer/login', authRateLimiter, validate(customerLoginSchema), authController.customerLogin);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Authentication]
 *     summary: Rotate refresh token and issue new access & refresh JWT tokens
 *     security: []
 *     responses:
 *       200: { description: Session refreshed }
 *       401: { description: Invalid or revoked refresh token }
 */
router.post('/refresh', validate(refreshTokenSchema), authController.refresh);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Authentication]
 *     summary: Revoke current or all user sessions
 *     responses:
 *       200: { description: Logged out successfully }
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @openapi
 * /auth/forgot-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Request password reset email
 *     security: []
 *     responses:
 *       200: { description: Neutral response confirming reset request }
 */
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), authController.forgotPassword);

/**
 * @openapi
 * /auth/reset-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Reset password using token and revoke all active sessions
 *     security: []
 *     responses:
 *       200: { description: Password reset successful }
 *       400: { description: Invalid or expired reset token }
 */
router.post('/reset-password', authRateLimiter, validate(resetPasswordSchema), authController.resetPassword);

/**
 * @openapi
 * /auth/change-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Change authenticated user's password and revoke active sessions
 *     responses:
 *       200: { description: Password changed }
 *       400: { description: Current password incorrect }
 */
router.post('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);

router.get('/me', authenticate, authController.getMe);
router.get('/sessions', authenticate, authController.getSessions);
router.delete('/sessions/:sessionId', authenticate, authController.revokeSession);

module.exports = router;
