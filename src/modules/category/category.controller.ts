import { Request, Response } from 'express';
import { CategoryService } from './category.service';
import ApiResponse from '../../utils/apiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { MediaService } from "../media/media.service";

import CustomError from "../../helpers/CustomError";
import { SubscriptionService } from "../subscription/subscription.service";
import { Category } from './category.model';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';
import { getIO } from '../../socket';

const emitCategoryImageUpdated = (
  tenantId: string,
  userId: string | undefined,
  payload: { categoryId: string; image: any; name?: string }
) => {
  try {
    const io = getIO();
    if (tenantId) {
      io.to(`tenant_${tenantId}`).emit('category_image_updated', payload);
    } else if (userId) {
      io.to(`user_${userId}`).emit('category_image_updated', payload);
    }
  } catch {}
};

const emitCategoryImageFailed = (
  tenantId: string,
  userId: string | undefined,
  payload: { categoryId: string; message: string; name?: string }
) => {
  try {
    const io = getIO();
    if (tenantId) {
      io.to(`tenant_${tenantId}`).emit('category_image_upload_failed', payload);
    } else if (userId) {
      io.to(`user_${userId}`).emit('category_image_upload_failed', payload);
    }
  } catch {}
};

const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const userId = (req as any).user?._id?.toString();
  req.body.tenantId = tenantId;

  const activeSub = await SubscriptionService.getTenantSubscription(tenantId);
  if (!activeSub || activeSub.status !== 'active') {
    throw new CustomError(403, 'You do not have an active subscription. Please upgrade your plan to add categories.');
  }

  const pendingFilePath = req.file?.path;
  if (pendingFilePath) {
    req.body.image = { public_id: '', secure_url: '' };
  }

  const result = await CategoryService.createCategory(req.body);

  if (pendingFilePath) {
    const categoryId = String(result._id);
    const categoryName = result.name;
    setImmediate(async () => {
      try {
        const uploadResult = await MediaService.uploadImage(null, pendingFilePath, {
          tenantId,
          kind: 'category',
        });
        const uploadedImage = {
          public_id: uploadResult.public_id,
          secure_url: uploadResult.secure_url,
          provider: uploadResult.provider,
        };
        await Category.updateOne(
          { _id: result._id, tenantId },
          { $set: { image: uploadedImage } }
        );
        void CacheInvalidation.invalidateCategory(String(tenantId), categoryId);
        void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));
        emitCategoryImageUpdated(String(tenantId), userId, {
          categoryId,
          image: uploadedImage,
          name: categoryName,
        });
      } catch (err: any) {
        console.error('Background category image upload failed:', err);
        emitCategoryImageFailed(String(tenantId), userId, {
          categoryId,
          name: categoryName,
          message: err?.message || 'Failed to upload category image',
        });
      }
    });
  }

  ApiResponse.sendSuccess(res, 201, 'Category created successfully', result);
});

const getCategoriesByTenant = asyncHandler(async (req: Request, res: Response) => {
  const result = await CategoryService.getCategoriesByTenant(req.params.tenantId as string, req.query);
  ApiResponse.sendSuccess(res, 200, 'Categories retrieved successfully', result.data, result.meta);
});

const getAllCategories = asyncHandler(async (req: Request, res: Response) => {
  const result = await CategoryService.getAllCategories();
  ApiResponse.sendSuccess(res, 200, 'All Categories retrieved successfully', result);
});

const getMyCategories = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await CategoryService.getCategoriesByTenant(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Categories retrieved successfully', result.data, result.meta);
});

const getSingleCategory = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await CategoryService.getSingleCategory(req.params.id as string, tenantId);
  if (!result) {
    return ApiResponse.sendError(res, 404, 'Category not found or unauthorized');
  }
  ApiResponse.sendSuccess(res, 200, 'Category retrieved successfully', result);
});

const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const userId = (req as any).user?._id?.toString();
  const categoryId = req.params.id as string;
  let oldImage: any = null;
  const pendingFilePath = req.file?.path;

  if (pendingFilePath) {
    try {
      const existingCategory = await Category.findOne({ _id: categoryId, tenantId }).select('image').lean();
      if (existingCategory?.image && (existingCategory.image.public_id || existingCategory.image.secure_url)) {
        oldImage = existingCategory.image;
      }
    } catch (e) {
      console.error("Error finding category for image cleanup:", e);
    }
  }

  const result = await CategoryService.updateCategory(categoryId, tenantId, req.body);
  if (!result) {
    return ApiResponse.sendError(res, 404, 'Category not found or unauthorized');
  }

  if (pendingFilePath) {
    const categoryName = result.name;
    setImmediate(async () => {
      try {
        const uploadResult = await MediaService.uploadImage(null, pendingFilePath, {
          tenantId,
          kind: 'category',
        });
        const uploadedImage = {
          public_id: uploadResult.public_id,
          secure_url: uploadResult.secure_url,
          provider: uploadResult.provider,
        };
        await Category.updateOne(
          { _id: result._id, tenantId },
          { $set: { image: uploadedImage } }
        );
        void CacheInvalidation.invalidateCategory(String(tenantId), categoryId);
        void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));

        if (oldImage) {
          MediaService.deleteImages([oldImage], { tenantId, reason: 'category_update' }).catch(err =>
            console.error("Failed to delete old category image:", err)
          );
        }

        emitCategoryImageUpdated(String(tenantId), userId, {
          categoryId,
          image: uploadedImage,
          name: categoryName,
        });
      } catch (err: any) {
        console.error('Background category image upload failed on update:', err);
        emitCategoryImageFailed(String(tenantId), userId, {
          categoryId,
          name: categoryName,
          message: err?.message || 'Failed to upload updated category image',
        });
      }
    });
  }

  ApiResponse.sendSuccess(res, 200, 'Category updated successfully', result);
});

const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await CategoryService.deleteCategory(req.params.id as string, tenantId);
  if (!result) {
    return ApiResponse.sendError(res, 404, 'Category not found or unauthorized');
  }
  if (result.image && (result.image.public_id || result.image.secure_url)) {
    MediaService.deleteImages([result.image], { tenantId, reason: 'category_delete' }).catch(err =>
      console.error("Failed to delete category image:", err)
    );
  }
  ApiResponse.sendSuccess(res, 200, 'Category deleted successfully');
});

export const CategoryController = {
  createCategory,
  getCategoriesByTenant,
  getAllCategories,
  getMyCategories,
  getSingleCategory,
  updateCategory,
  deleteCategory,
};
