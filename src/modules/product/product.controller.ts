import { Request, Response } from "express";
import { ProductService } from "./product.service";
import ApiResponse from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { MediaService } from "../media/media.service";
import { SubscriptionService } from "../subscription/subscription.service";
import CustomError from "../../helpers/CustomError";
import { Product } from "./product.model";
import { Subscription } from "../subscription/subscription.model";
import { CacheInvalidation } from "../../services/cache/cache.invalidation";
import { getIO } from "../../socket";

const emitProductImagesUpdated = (
  tenantId: string,
  userId: string | undefined,
  payload: { productId: string; images: any[]; title?: string }
) => {
  try {
    const io = getIO();
    if (tenantId) {
      io.to(`tenant_${tenantId}`).emit("product_images_updated", payload);
    } else if (userId) {
      io.to(`user_${userId}`).emit("product_images_updated", payload);
    }
  } catch {}
};

const emitProductImagesFailed = (
  tenantId: string,
  userId: string | undefined,
  payload: { productId: string; message: string; title?: string }
) => {
  try {
    const io = getIO();
    if (tenantId) {
      io.to(`tenant_${tenantId}`).emit("product_images_upload_failed", payload);
    } else if (userId) {
      io.to(`user_${userId}`).emit("product_images_upload_failed", payload);
    }
  } catch {}
};

const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const userId = (req as any).user?._id?.toString();
  req.body.tenantId = tenantId;

  if (req.body.name && !req.body.title) {
    req.body.title = req.body.name;
  }

  if (!req.body.title || typeof req.body.title !== 'string' || !req.body.title.trim()) {
    throw new CustomError(400, "Product title is required");
  }

  if (!req.body.categoryId || typeof req.body.categoryId !== 'string' || !req.body.categoryId.trim()) {
    throw new CustomError(400, "Category is required");
  }
  req.body.categoryId = req.body.categoryId.trim();

  if (req.body.price !== undefined) {
    if (req.body.discountedPrice === undefined) req.body.discountedPrice = Number(req.body.price);
    if (req.body.originalPrice === undefined) req.body.originalPrice = Number(req.body.price);
  }

  if (req.body.discountedPrice !== undefined) {
    req.body.discountedPrice = Number(req.body.discountedPrice);
  }
  if (req.body.originalPrice !== undefined) {
    req.body.originalPrice = Number(req.body.originalPrice);
  }

  if (req.body.discountedPrice === undefined || isNaN(req.body.discountedPrice) || req.body.discountedPrice < 0) {
    throw new CustomError(400, "Selling price is required and must be 0 or greater");
  }
  if (req.body.originalPrice === undefined || isNaN(req.body.originalPrice) || req.body.originalPrice < 0) {
    throw new CustomError(400, "Regular price is required and must be 0 or greater");
  }

  if (req.body.saveAmount !== undefined) {
    req.body.saveAmount = Number(req.body.saveAmount);
  } else {
    req.body.saveAmount = Math.max(0, req.body.originalPrice - req.body.discountedPrice);
  }

  if (req.body.stock !== undefined) {
    if (Array.isArray(req.body.stock)) {
      req.body.stock = req.body.stock[req.body.stock.length - 1];
    }
    req.body.stock = Number(req.body.stock) || 0;
  }
  if (req.body.weight !== undefined) {
    req.body.weight = Number(req.body.weight) || 0;
  }

  if (req.body.features && typeof req.body.features === "string") {
    try {
      req.body.features = JSON.parse(req.body.features);
    } catch (e) {
      req.body.features = [];
    }
  }

  if (req.body.videos && typeof req.body.videos === "string") {
    try {
      req.body.videos = JSON.parse(req.body.videos);
    } catch (e) {
      req.body.videos = [];
    }
  }

  if (req.body.isAuthentic !== undefined) {
    req.body.isAuthentic = req.body.isAuthentic === "true";
  }

  if (req.body.dimensions && typeof req.body.dimensions === "string") {
    try {
      req.body.dimensions = JSON.parse(req.body.dimensions);
    } catch (e) {
      delete req.body.dimensions;
    }
  }

  if (req.body.specifications && typeof req.body.specifications === "string") {
    try {
      req.body.specifications = JSON.parse(req.body.specifications);
    } catch (e) {
      req.body.specifications = [];
    }
  }

  if (req.body.hasVariants !== undefined) {
    req.body.hasVariants = req.body.hasVariants === true || req.body.hasVariants === "true";
  }

  if (req.body.variants && typeof req.body.variants === "string") {
    try {
      req.body.variants = JSON.parse(req.body.variants);
    } catch (e) {
      req.body.variants = [];
    }
  }

  if (Array.isArray(req.body.variants)) {
    req.body.variants = req.body.variants
      .filter((v: any) => v && (v.color?.trim() || v.size?.trim() || v.stock !== undefined))
      .map((v: any) => ({
        color: (v.color || '').trim(),
        size: (v.size || '').trim(),
        stock: Math.max(0, Number(v.stock) || 0),
        sku: (v.sku || '').trim(),
      }));

    if (req.body.hasVariants && req.body.variants.length > 0) {
      req.body.stock = req.body.variants.reduce((sum: number, v: any) => sum + v.stock, 0);
    }
  } else {
    req.body.variants = [];
  }

  if (req.body.stock === undefined || isNaN(Number(req.body.stock)) || Number(req.body.stock) <= 0) {
    throw new CustomError(400, "Stock quantity must be greater than 0 when creating a product");
  }

  const pendingFilePaths: string[] = [];
  if (req.files && Array.isArray(req.files) && req.files.length > 0) {
    if (req.files.length > 4) {
      return ApiResponse.sendError(res, 400, "You can upload a maximum of 4 images per product.");
    }
    for (const file of req.files) {
      if (file?.path) pendingFilePaths.push(file.path);
    }
  }
  req.body.images = [];

  const result = await ProductService.createProduct(req.body);

  // Upload product images in background and notify frontend via Socket.IO
  if (pendingFilePaths.length > 0) {
    const productId = String(result._id);
    const productSlug = result.slug;
    const productTitle = result.title;
    setImmediate(async () => {
      try {
        const uploadResults = await Promise.all(
          pendingFilePaths.map((filePath) =>
            MediaService.uploadImage(null, filePath, {
              tenantId,
              kind: 'product',
            })
          )
        );
        const uploadedImages = uploadResults.map((uploadResult) => ({
          public_id: uploadResult.public_id,
          secure_url: uploadResult.secure_url,
          provider: uploadResult.provider,
        }));

        await Product.updateOne(
          { _id: result._id, tenantId },
          { $set: { images: uploadedImages } }
        );
        void CacheInvalidation.invalidateProduct(String(tenantId), productId, productSlug);
        void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));

        emitProductImagesUpdated(String(tenantId), userId, {
          productId,
          images: uploadedImages,
          title: productTitle,
        });
      } catch (err: any) {
        console.error("Background product image upload failed:", err);
        emitProductImagesFailed(String(tenantId), userId, {
          productId,
          title: productTitle,
          message: err?.message || "Failed to upload product images",
        });
      }
    });
  }

  ApiResponse.sendSuccess(res, 201, "Product created successfully", result);
});

// SECURITY FIX: getAllProducts is now super_admin only — guarded at the route level
const getAllProducts = asyncHandler(async (req: Request, res: Response) => {
  const result = await ProductService.getAllProducts();
  ApiResponse.sendSuccess(res, 200, "Products retrieved successfully", result);
});

const getProductsByTenant = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await ProductService.getProductsByTenant(
      req.params.tenantId as string,
      req.query
    );
    ApiResponse.sendSuccess(
      res,
      200,
      "Products retrieved successfully",
      result.data,
      result.meta
    );
  },
);

const getBestsellingProducts = asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 8;
  const result = await ProductService.getBestsellingProducts(req.params.tenantId as string, limit);
  ApiResponse.sendSuccess(res, 200, "Bestselling products retrieved successfully", result);
});

const getMyProducts = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await ProductService.getMyProducts(tenantId, req.query);
  ApiResponse.sendSuccess(
    res,
    200,
    "Products retrieved successfully",
    result.data,
    result.meta,
  );
});

const getSingleProduct = asyncHandler(async (req: Request, res: Response) => {
  const result = await ProductService.getSingleProduct(req.params.id as string);
  ApiResponse.sendSuccess(res, 200, "Product retrieved successfully", result);
});

const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  // SECURITY FIX (IDOR): Get tenantId from JWT, not from request body
  const tenantId = (req as any).user.tenantId;
  const imagesToDelete: any[] = [];

  if (req.body.name && !req.body.title) {
    req.body.title = req.body.name;
  }

  if (req.body.price !== undefined) {
    if (req.body.discountedPrice === undefined) req.body.discountedPrice = Number(req.body.price);
    if (req.body.originalPrice === undefined) req.body.originalPrice = Number(req.body.price);
  }

  if (req.body.discountedPrice !== undefined) {
    req.body.discountedPrice = Number(req.body.discountedPrice);
  }
  if (req.body.originalPrice !== undefined) {
    req.body.originalPrice = Number(req.body.originalPrice);
  }
  if (req.body.saveAmount !== undefined) {
    req.body.saveAmount = Number(req.body.saveAmount);
  } else if (req.body.originalPrice !== undefined && req.body.discountedPrice !== undefined) {
    req.body.saveAmount = Math.max(0, req.body.originalPrice - req.body.discountedPrice);
  }

  if (req.body.stock !== undefined) {
    if (Array.isArray(req.body.stock)) {
      req.body.stock = req.body.stock[req.body.stock.length - 1];
    }
    req.body.stock = Number(req.body.stock) || 0;
  }
  if (req.body.weight !== undefined) {
    req.body.weight = Number(req.body.weight) || 0;
  }

  if (req.body.features && typeof req.body.features === "string") {
    try {
      req.body.features = JSON.parse(req.body.features);
    } catch (e) {
      delete req.body.features;
    }
  }

  if (req.body.videos && typeof req.body.videos === "string") {
    try {
      req.body.videos = JSON.parse(req.body.videos);
    } catch (e) {
      delete req.body.videos;
    }
  }

  if (req.body.dimensions && typeof req.body.dimensions === "string") {
    try {
      req.body.dimensions = JSON.parse(req.body.dimensions);
    } catch (e) {
      delete req.body.dimensions;
    }
  }

  if (req.body.specifications && typeof req.body.specifications === "string") {
    try {
      req.body.specifications = JSON.parse(req.body.specifications);
    } catch (e) {
      delete req.body.specifications;
    }
  }

  if (req.body.isAuthentic !== undefined) {
    req.body.isAuthentic = req.body.isAuthentic === "true";
  }

  if (req.body.hasVariants !== undefined) {
    req.body.hasVariants = req.body.hasVariants === true || req.body.hasVariants === "true";
  }

  if (req.body.variants !== undefined) {
    if (typeof req.body.variants === "string") {
      try {
        req.body.variants = JSON.parse(req.body.variants);
      } catch (e) {
        req.body.variants = [];
      }
    }

    if (Array.isArray(req.body.variants)) {
      req.body.variants = req.body.variants
        .filter((v: any) => v && (v.color?.trim() || v.size?.trim() || v.stock !== undefined))
        .map((v: any) => ({
          ...(v._id ? { _id: v._id } : {}),
          color: (v.color || '').trim(),
          size: (v.size || '').trim(),
          stock: Math.max(0, Number(v.stock) || 0),
          sku: (v.sku || '').trim(),
        }));

      if (req.body.hasVariants && req.body.variants.length > 0) {
        req.body.stock = req.body.variants.reduce((sum: number, v: any) => sum + v.stock, 0);
      }
    }
  }

  let existingImages: any[] = [];
  if (req.body.existingImages) {
    try {
      existingImages = JSON.parse(req.body.existingImages);
    } catch (e) {
      existingImages = [];
    }
  }

  let imageManifest: Array<{ type: 'existing' | 'new'; secure_url?: string; newIndex?: number }> | null = null;
  if (req.body.imageManifest) {
    try {
      imageManifest = JSON.parse(req.body.imageManifest);
    } catch (e) {
      imageManifest = null;
    }
  }

  const pendingNewFilePaths: string[] = [];
  if (req.files && Array.isArray(req.files) && req.files.length > 0) {
    for (const file of req.files) {
      if (file?.path) pendingNewFilePaths.push(file.path);
    }
  }

  let verifiedExistingImagesForBg: any[] = [];
  if (req.body.existingImages !== undefined || pendingNewFilePaths.length > 0) {
    // Fetch existing product scoped to tenantId to validate retained images (prevents foreign public_id injection)
    const existingProduct = await Product.findOne({ _id: req.params.id as string, tenantId }).select('images').lean();
    const dbImagesByUrl = new Map<string, any>();
    const dbImagesById = new Map<string, any>();
    if (existingProduct?.images) {
      for (const dbImg of existingProduct.images) {
        if (dbImg?.secure_url) dbImagesByUrl.set(dbImg.secure_url, dbImg);
        if (dbImg?.public_id) dbImagesById.set(dbImg.public_id, dbImg);
      }
    }

    // Only keep existingImages that actually belong to this product in the database
    const verifiedExistingImages: any[] = [];
    for (const img of existingImages) {
      const match =
        (img?.secure_url && dbImagesByUrl.get(img.secure_url)) ||
        (img?.public_id && dbImagesById.get(img.public_id));
      if (match && !verifiedExistingImages.some((v) => v.secure_url === match.secure_url)) {
        verifiedExistingImages.push(match);
      }
    }
    verifiedExistingImagesForBg = verifiedExistingImages;

    const totalExpectedCount = verifiedExistingImages.length + pendingNewFilePaths.length;
    if (totalExpectedCount > 4) {
      return ApiResponse.sendError(res, 400, "You can upload a maximum of 4 images per product.");
    }

    // Identify replaced or removed images for cleanup AFTER database update succeeds
    if (existingProduct && existingProduct.images && existingProduct.images.length > 0 && pendingNewFilePaths.length === 0) {
      const retainedPublicIds = new Set(verifiedExistingImages.map((img: any) => img.public_id).filter(Boolean));
      for (const oldImg of existingProduct.images) {
        if (oldImg?.public_id && !retainedPublicIds.has(oldImg.public_id)) {
          imagesToDelete.push(oldImg);
        }
      }
    }

    // Keep verified existing images immediately; new images will be appended/merged in background
    req.body.images = verifiedExistingImages.map((img: any) => ({
      public_id: img.public_id,
      secure_url: img.secure_url,
      ...(img.provider ? { provider: img.provider } : {}),
    }));
  }

  delete req.body.existingImages;
  delete req.body.imageManifest;

  // SECURITY FIX (IDOR): Pass tenantId so service scopes the query to caller's tenant
  const result = await ProductService.updateProduct(
    req.params.id as string,
    tenantId,
    req.body,
  );

  // If new images were uploaded, process them in background and emit Socket.IO update
  if (pendingNewFilePaths.length > 0 && result) {
    const userId = (req as any).user?._id?.toString();
    const productId = String(result._id);
    const productSlug = result.slug;
    const productTitle = result.title;
    const manifestSnapshot = imageManifest;
    const retainedSnapshot = verifiedExistingImagesForBg;

    setImmediate(async () => {
      try {
        const uploadResults = await Promise.all(
          pendingNewFilePaths.map((filePath) =>
            MediaService.uploadImage(null, filePath, {
              tenantId,
              kind: 'product',
            })
          )
        );
        const newImages = uploadResults.map((uploadResult) => ({
          public_id: uploadResult.public_id,
          secure_url: uploadResult.secure_url,
          provider: uploadResult.provider,
        }));

        let combinedImages: any[] = [];
        if (manifestSnapshot && Array.isArray(manifestSnapshot) && manifestSnapshot.length > 0) {
          const existingMap = new Map<string, any>();
          retainedSnapshot.forEach((img) => {
            if (img && img.secure_url) existingMap.set(img.secure_url, img);
          });
          manifestSnapshot.forEach((item) => {
            if (item.type === 'existing' && item.secure_url && existingMap.has(item.secure_url)) {
              combinedImages.push(existingMap.get(item.secure_url));
            } else if (item.type === 'new' && typeof item.newIndex === 'number' && newImages[item.newIndex]) {
              combinedImages.push(newImages[item.newIndex]);
            }
          });
          retainedSnapshot.forEach((img) => {
            if (!combinedImages.some((ci) => ci.secure_url === img.secure_url)) combinedImages.push(img);
          });
          newImages.forEach((img) => {
            if (!combinedImages.some((ci) => ci.secure_url === img.secure_url)) combinedImages.push(img);
          });
        } else {
          combinedImages = [...retainedSnapshot, ...newImages];
        }

        const finalImages = combinedImages.slice(0, 4).map((img: any) => ({
          public_id: img.public_id,
          secure_url: img.secure_url,
          ...(img.provider ? { provider: img.provider } : {}),
        }));

        await Product.updateOne(
          { _id: result._id, tenantId },
          { $set: { images: finalImages } }
        );
        void CacheInvalidation.invalidateProduct(String(tenantId), productId, productSlug);
        void CacheInvalidation.invalidateMerchantDashboard(String(tenantId));

        emitProductImagesUpdated(String(tenantId), userId, {
          productId,
          images: finalImages,
          title: productTitle,
        });
      } catch (err: any) {
        console.error("Background product image upload failed on update:", err);
        emitProductImagesFailed(String(tenantId), userId, {
          productId,
          title: productTitle,
          message: err?.message || "Failed to upload updated product images",
        });
      }
    });
  }

  // Delete removed old images ONLY AFTER successful database update
  if (imagesToDelete.length > 0) {
    MediaService.deleteImages(imagesToDelete, { tenantId, reason: 'product_update' }).catch((err: any) =>
      console.error("Media delete error:", err)
    );
  }

  ApiResponse.sendSuccess(res, 200, "Product updated successfully", result);
});

const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  // SECURITY FIX (IDOR): Scope delete to caller's tenantId from JWT
  const tenantId = (req as any).user.tenantId;
  const result = await ProductService.deleteProduct(req.params.id as string, tenantId);
  ApiResponse.sendSuccess(res, 200, "Product deleted successfully");
});

const checkProductLimit = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const subscription = await Subscription.findOne({ tenantId, status: 'active' }).populate('packageId');
  if (subscription && subscription.packageId) {
    const productLimit = (subscription.packageId as any).productLimit;
    const currentCount = await Product.countDocuments({ tenantId });
    if (currentCount >= productLimit) {
      throw new CustomError(403, "PRODUCT_LIMIT_REACHED");
    }
  }
  ApiResponse.sendSuccess(res, 200, "Limit check passed", { allowed: true });
});

const deleteAllProductsByTenant = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = req.params.tenantId;
  const result = await ProductService.deleteAllProductsByTenant(tenantId as string);
  ApiResponse.sendSuccess(res, 200, "All products for the store have been deleted successfully");
});

export const ProductController = {
  createProduct,
  checkProductLimit,
  getAllProducts,
  getMyProducts,
  getProductsByTenant,
  getBestsellingProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  deleteAllProductsByTenant,
};
