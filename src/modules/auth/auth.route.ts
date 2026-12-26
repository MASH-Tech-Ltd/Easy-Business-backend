import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate, validateRegister, registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from './auth.validation';
import { authLimiter, searchLimiter, customRateLimit } from '../../middleware/rateLimiter';

const router = Router();

// Public real-time subdomain availability check (uses searchLimiter 300/15min so debounced typing never trips authLimiter)
router.get('/check-subdomain', searchLimiter, AuthController.checkSubdomain);

// Apply auth rate limit to all auth routes
router.use(authLimiter);

// SECURITY FIX: Added Zod validation middleware to both endpoints.
// Validates email format, password length (min 8), name length.
// Replaces req.body with sanitized data — extra fields are stripped.

// Specific strict rate limits per auth action
const loginLimit = customRateLimit(15 * 60 * 1000, 10, 'Too many login attempts, try again after 15 minutes.');
const forgotLimit = customRateLimit(60 * 60 * 1000, 5, 'Too many reset requests, try again after 1 hour.');
const registerLimit = customRateLimit(60 * 60 * 1000, 10, 'Too many registration attempts, try again after 1 hour.');

import { authMiddleware } from '../../middleware/authMiddleware';

router.post('/register', registerLimit, validateRegister, AuthController.register);
router.post('/login', loginLimit, validate(loginSchema), AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/forgot-password', forgotLimit, validate(forgotPasswordSchema), AuthController.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), AuthController.resetPassword);
router.post('/refresh-token', AuthController.refreshToken);
router.post('/change-password-request', authMiddleware('super_admin', 'tenant_admin'), AuthController.requestChangePassword);
router.post('/change-password-verify', authMiddleware('super_admin', 'tenant_admin'), AuthController.verifyChangePassword);
router.post('/change-password', authMiddleware('super_admin', 'tenant_admin', 'customer'), AuthController.changePasswordDirect);

// 2FA Authenticator Routes
router.post('/2fa/setup', authMiddleware('super_admin', 'tenant_admin', 'customer'), AuthController.setup2FA);
router.post('/2fa/verify-enable', authMiddleware('super_admin', 'tenant_admin', 'customer'), AuthController.verifyEnable2FA);
router.post('/2fa/disable', authMiddleware('super_admin', 'tenant_admin', 'customer'), AuthController.disable2FA);
router.get('/2fa/status', authMiddleware('super_admin', 'tenant_admin', 'customer'), AuthController.get2FAStatus);
router.post('/2fa/verify-login', loginLimit, AuthController.verify2FALogin);

export const AuthRoutes = router;
