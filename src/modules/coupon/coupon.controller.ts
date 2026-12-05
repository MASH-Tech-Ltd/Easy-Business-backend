import { Request, Response } from 'express';
import ApiResponse from '../../utils/apiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { CouponService } from './coupon.service';

const createCoupon = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId;
  const userId = (req as any).user?._id;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context missing');
  }

  const result = await CouponService.createCoupon(String(tenantId), String(userId || ''), req.body);
  ApiResponse.sendSuccess(res, 201, 'Coupon created successfully', result);
});

const getCoupons = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context missing');
  }

  const result = await CouponService.getCouponsByTenant(String(tenantId), req.query);
  ApiResponse.sendSuccess(res, 200, 'Coupons retrieved successfully', result.data, result.meta);
});

const getCouponById = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context missing');
  }

  const result = await CouponService.getCouponById(String(req.params.id), String(tenantId));
  ApiResponse.sendSuccess(res, 200, 'Coupon retrieved successfully', result);
});

const updateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context missing');
  }

  const result = await CouponService.updateCoupon(
    String(req.params.id),
    String(tenantId),
    req.body
  );
  ApiResponse.sendSuccess(res, 200, 'Coupon updated successfully', result);
});

const toggleCouponStatus = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context missing');
  }

  const result = await CouponService.toggleCouponStatus(
    String(req.params.id),
    String(tenantId),
    Boolean(req.body.isActive)
  );
  ApiResponse.sendSuccess(res, 200, 'Coupon status updated successfully', result);
});

const deleteCoupon = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context missing');
  }

  const result = await CouponService.deleteCoupon(String(req.params.id), String(tenantId));
  ApiResponse.sendSuccess(res, 200, 'Coupon deleted successfully', result);
});

const getCouponAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context missing');
  }

  const result = await CouponService.getCouponAnalytics(String(req.params.id), String(tenantId));
  ApiResponse.sendSuccess(res, 200, 'Coupon analytics retrieved successfully', result);
});

const validateCoupon = asyncHandler(async (req: Request, res: Response) => {
  // Tenant context comes strictly from tenantMiddleware (Host / X-Forwarded-Host)
  // or authenticated merchant JWT (e.g. manual order preview)
  const tenantId = (req as any).tenantId || (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 400, 'Store context could not be resolved');
  }

  const result = await CouponService.validateCouponForOrder({
    tenantId: String(tenantId),
    code: req.body.code,
    items: req.body.items,
    customerPhone: req.body.customerPhone,
    shippingCharge: req.body.shippingCharge,
  });

  ApiResponse.sendSuccess(res, 200, result.message, result);
});

const checkActiveCoupons = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).tenantId || (req as any).user?.tenantId;
  if (!tenantId) {
    return ApiResponse.sendError(res, 400, 'Store context could not be resolved');
  }

  const result = await CouponService.hasActiveCoupons(String(tenantId));
  ApiResponse.sendSuccess(res, 200, 'Active coupon status checked', result);
});

export const CouponController = {
  createCoupon,
  getCoupons,
  getCouponById,
  updateCoupon,
  toggleCouponStatus,
  deleteCoupon,
  getCouponAnalytics,
  validateCoupon,
  checkActiveCoupons,
};
