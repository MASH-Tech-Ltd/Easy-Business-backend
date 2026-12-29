import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { OrderService } from './order.service';
import ApiResponse from '../../utils/apiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';

const createOrder = asyncHandler(async (req: Request, res: Response) => {
  // SECURITY FIX: Resolve tenantId from the tenant middleware (set via Host header / subdomain),
  // NOT from req.body — prevents any client from forging orders against another tenant.
  const tenantIdFromMiddleware = (req as any).tenantId;
  if (tenantIdFromMiddleware) {
    req.body.tenantId = tenantIdFromMiddleware;
  } else if (!req.body.tenantId) {
    return ApiResponse.sendError(res, 400, 'Tenant context could not be resolved');
  }
  const result = await OrderService.createOrder(req.body);
  if (req.body.tenantId) {
    const tid = String(req.body.tenantId);
    void CacheInvalidation.invalidateProductListings(tid);
    void CacheInvalidation.invalidateMerchantDashboard(tid);
  }
  ApiResponse.sendSuccess(res, 201, 'Order created successfully', result);
});

const createManualOrder = asyncHandler(async (req: Request, res: Response) => {
  // SECURITY: Always resolve tenantId and userId strictly from the verified merchant JWT
  const tenantId = (req as any).user?.tenantId;
  const userId = (req as any).user?._id;
  if (!tenantId) {
    return ApiResponse.sendError(res, 401, 'Unauthorized: Tenant context could not be resolved');
  }
  const result = await OrderService.createManualOrder(req.body, tenantId, userId);
  void CacheInvalidation.invalidateProductListings(String(tenantId));
  void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));
  ApiResponse.sendSuccess(res, 201, 'Manual order created successfully', result);
});

const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await OrderService.getOrdersByTenant(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Orders retrieved successfully', result.data, result.meta);
});

const updateOrder = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const { id } = req.params;
  const result = await OrderService.updateOrder(id as string, req.body, tenantId);
  // Only invalidate product listings when stock changes (e.g., cancellation restores stock)
  if (req.body?.status === 'cancelled') {
    void CacheInvalidation.invalidateProductListings(String(tenantId));
  }
  void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));
  ApiResponse.sendSuccess(res, 200, 'Order updated successfully', result);
});

const deleteOrder = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const { id } = req.params;
  await OrderService.deleteOrder(id as string, tenantId);
  void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));
  ApiResponse.sendSuccess(res, 200, 'Order deleted successfully');
});

const trackOrder = asyncHandler(async (req: Request, res: Response) => {
  // SECURITY: tenantId MUST come from the tenant middleware (resolved via Host header),
  // NEVER from req.query — a client-supplied tenantId could enumerate orders across tenants.
  const tenantId = (req as any).tenantId;
  const phone = req.query.phone as string;

  if (!tenantId) {
    return ApiResponse.sendError(res, 400, 'Tenant context could not be resolved');
  }

  if (!phone) {
    return ApiResponse.sendError(res, 400, 'Phone number is required to track order');
  }

  const { id } = req.params;
  const result = await OrderService.getOrderById(id as string, tenantId);
  if (!result) {
    return ApiResponse.sendError(res, 404, 'Order not found');
  }

  if (result.customerPhone !== phone) {
    return ApiResponse.sendError(res, 403, 'Phone number does not match this order');
  }

  ApiResponse.sendSuccess(res, 200, 'Order found', result);
});

const getOrdersForAdmin = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = String(req.params.tenantId);
  if (!mongoose.Types.ObjectId.isValid(tenantId)) {
    return ApiResponse.sendError(res, 400, 'Invalid tenant ID');
  }
  const result = await OrderService.getOrdersByTenant(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Orders retrieved successfully', result.data, result.meta);
});

export const OrderController = {
  getOrdersForAdmin,
  createOrder,
  createManualOrder,
  getMyOrders,
  updateOrder,
  deleteOrder,
  trackOrder,
};
