import { Router } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { checkoutLimiter, dashboardLimiter, storefrontPublicLimiter } from '../../middleware/rateLimiter';
import { validateRequest } from '../../middleware/validateRequest';
import { CouponController } from './coupon.controller';
import { CouponValidation } from './coupon.validation';

const router = Router();

// Public storefront check for active coupons (must stay above '/:id')
router.get(
  '/has-active',
  storefrontPublicLimiter,
  CouponController.checkActiveCoupons
);

// Public storefront coupon validation (tenantId resolved via global tenantMiddleware)
router.post(
  '/validate',
  checkoutLimiter,
  validateRequest(CouponValidation.validateCouponValidation),
  CouponController.validateCoupon
);

// Merchant-protected coupon management routes
router.post(
  '/',
  authMiddleware('tenant_admin'),
  dashboardLimiter,
  validateRequest(CouponValidation.createCouponValidation),
  CouponController.createCoupon
);

router.get(
  '/',
  authMiddleware('tenant_admin'),
  dashboardLimiter,
  CouponController.getCoupons
);

router.get(
  '/:id',
  authMiddleware('tenant_admin'),
  dashboardLimiter,
  CouponController.getCouponById
);

router.patch(
  '/:id',
  authMiddleware('tenant_admin'),
  dashboardLimiter,
  validateRequest(CouponValidation.updateCouponValidation),
  CouponController.updateCoupon
);

router.patch(
  '/:id/status',
  authMiddleware('tenant_admin'),
  dashboardLimiter,
  validateRequest(CouponValidation.updateCouponStatusValidation),
  CouponController.toggleCouponStatus
);

router.delete(
  '/:id',
  authMiddleware('tenant_admin'),
  dashboardLimiter,
  CouponController.deleteCoupon
);

router.get(
  '/:id/analytics',
  authMiddleware('tenant_admin'),
  dashboardLimiter,
  CouponController.getCouponAnalytics
);

export const CouponRoutes = router;
