import { Request, Response } from 'express';
import { TenantService } from './tenant.service';
import ApiResponse from '../../utils/apiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { MediaService } from '../media/media.service';
import { Tenant } from './tenant.model';
import { User } from '../auth/auth.model';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';
import { getIO } from '../../socket';

const createTenant = asyncHandler(async (req: Request, res: Response) => {
  const result = await TenantService.createTenant(req.body);
  ApiResponse.sendSuccess(res, 201, 'Tenant and Admin created successfully', result);
});

const getAllTenants = asyncHandler(async (req: Request, res: Response) => {
  const result = await TenantService.getAllTenants(req.query);
  ApiResponse.sendSuccess(res, 200, 'Tenants retrieved successfully', result.data, result.meta);
});

const getMyStore = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await TenantService.getMyStore(tenantId);
  ApiResponse.sendSuccess(res, 200, 'Store retrieved successfully', result);
});

const updateMyStore = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const userId = (req as any).user?._id?.toString();
  const pendingFilePath = req.file?.path;

  const updatePayload: Record<string, any> = { ...req.body };

  if (pendingFilePath) {
    delete updatePayload.logo;
  }

  if (updatePayload.checkoutNote !== undefined) {
    updatePayload['settings.checkoutNote'] = updatePayload.checkoutNote;
    delete updatePayload.checkoutNote;
  }

  if (updatePayload.manualPaymentMethods !== undefined) {
    updatePayload['settings.manualPaymentMethods'] = updatePayload.manualPaymentMethods;
    delete updatePayload.manualPaymentMethods;
  }

  const result = await TenantService.updateMyStore(tenantId, updatePayload);
  const plainResult = (result as any)?.toObject ? (result as any).toObject() : result;

  const slugOrHosts = [
    plainResult?.slug,
    plainResult?.domain,
    plainResult?.customDomain,
  ].filter(Boolean) as string[];

  void CacheInvalidation.invalidateStoreSettings(String(tenantId), slugOrHosts);
  void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));
  void CacheInvalidation.invalidateAdminTenants();

  ApiResponse.sendSuccess(
    res,
    200,
    'Store updated successfully',
    plainResult && pendingFilePath
      ? { ...plainResult, logoUploadPending: true }
      : plainResult
  );

  // Upload store logo in background and sync via Socket.IO (like product images)
  if (pendingFilePath) {
    const oldLogoUrl: string | null = plainResult?.logo || null;
    setImmediate(async () => {
      try {
        const uploadResult = await MediaService.uploadImage(null, pendingFilePath, {
          tenantId,
          kind: 'logo',
        });
        const newLogoUrl = uploadResult.secure_url;

        await Tenant.updateOne({ _id: tenantId }, { $set: { logo: newLogoUrl } });
        void CacheInvalidation.invalidateStoreSettings(String(tenantId), slugOrHosts);
        void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));
        void CacheInvalidation.invalidateAdminTenants();
        void TenantService.purgeStoreFaviconCache({ ...(plainResult || {}), logo: newLogoUrl });

        if (oldLogoUrl && oldLogoUrl !== newLogoUrl) {
          MediaService.deleteImages([oldLogoUrl], { tenantId, reason: 'store_logo_update' }).catch((err: any) =>
            console.error("Failed to delete old store logo:", err)
          );
        }

        try {
          const io = getIO();
          const syncPayload = {
            tenantId: String(tenantId),
            logo: newLogoUrl,
          };
          if (tenantId) {
            io.to(`tenant_${String(tenantId)}`).emit('store_logo_updated', syncPayload);
          }
          if (userId) {
            io.to(`user_${userId}`).emit('store_logo_updated', syncPayload);
          }
          const superAdmins = await User.find({ role: 'super_admin' }).select('_id').lean();
          for (const admin of superAdmins) {
            io.to(`user_${String(admin._id)}`).emit('refresh_tenants');
          }
        } catch {}
      } catch (err: any) {
        console.error("Background store logo upload failed:", err);
        try {
          const io = getIO();
          const errPayload = {
            tenantId: String(tenantId),
            message: err?.message || "Failed to upload store logo",
          };
          if (tenantId) {
            io.to(`tenant_${String(tenantId)}`).emit('store_logo_upload_failed', errPayload);
          }
          if (userId) {
            io.to(`user_${userId}`).emit('store_logo_upload_failed', errPayload);
          }
        } catch {}
      }
    });
  }
});

const updateSlug = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const { slug } = req.body;
  const result = await TenantService.updateSlug(tenantId, slug);
  ApiResponse.sendSuccess(res, 200, 'Subdomain updated successfully', result);
});

const addCustomDomain = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const { customDomain } = req.body;
  const result = await TenantService.addCustomDomain(tenantId, customDomain);
  
  let message = 'Custom domain added successfully. Please verify DNS.';
  if ((result as any).isRetry) {
    if ((result as any).status === 'active') {
      message = 'Domain verified and active successfully!';
    } else {
      message = 'Refresh successful. Still verifying DNS records...';
    }
  }
  
  ApiResponse.sendSuccess(res, 200, message, result);
});

const getStoreInfoByDomain = asyncHandler(async (req: Request, res: Response) => {
  const { domain } = req.query;
  if (!domain || typeof domain !== 'string') {
    return ApiResponse.sendError(res, 400, 'Domain query parameter is required');
  }
  const result = await TenantService.getStoreInfoByDomain(domain);
  ApiResponse.sendSuccess(res, 200, 'Store info retrieved successfully', result);
});

const updateTenant = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await TenantService.updateTenant(id as string, req.body);
  ApiResponse.sendSuccess(res, 200, 'Tenant updated successfully', result);
});

const getTenantMetrics = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await TenantService.getTenantMetrics(id as string, req.query);
  ApiResponse.sendSuccess(res, 200, 'Tenant metrics retrieved successfully', result);
});

const deleteTenant = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await TenantService.deleteTenant(id as string);
  ApiResponse.sendSuccess(res, 200, 'Tenant deleted successfully', result);
});

const toggleDeviceBan = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { deviceKey, ban, reason } = req.body;
  if (!deviceKey || typeof ban !== 'boolean') {
    return ApiResponse.sendError(res, 400, 'deviceKey and boolean ban flag are required');
  }
  const result = await TenantService.toggleDeviceBan(id as string, String(deviceKey), ban, reason);
  ApiResponse.sendSuccess(
    res,
    200,
    ban ? 'Device banned successfully' : 'Device unbanned successfully',
    result
  );
});

const removeCustomDomain = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await TenantService.removeCustomDomain(tenantId);
  ApiResponse.sendSuccess(res, 200, 'Custom domain disconnected successfully', result);
});

export const TenantController = {
  createTenant,
  getAllTenants,
  getMyStore,
  updateMyStore,
  updateSlug,
  addCustomDomain,
  removeCustomDomain,
  getStoreInfoByDomain,
  updateTenant,
  getTenantMetrics,
  deleteTenant,
  toggleDeviceBan
};
