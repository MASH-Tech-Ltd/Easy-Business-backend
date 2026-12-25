import { IProduct, ALLOWED_SORT_FIELDS } from './product.interface';
import { Product } from './product.model';
import { Types } from 'mongoose';
import { paginationHelper } from '../../helpers/paginationHelper';
import { Category } from '../category/category.model';
import CustomError from '../../helpers/CustomError';
import { MediaService } from '../media/media.service';
import { Subscription } from '../subscription/subscription.model';
import { CacheService } from '../../services/cache/cache.service';
import { CacheKeys } from '../../services/cache/cache.keys';
import { CACHE_TTL } from '../../services/cache/cache.ttl';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';


const createProduct = async (payload: Partial<IProduct>): Promise<IProduct> => {
  const { tenantId } = payload;
  if (!tenantId) {
    throw new CustomError(400, 'tenantId is required to create a product');
  }

  // Fetch active subscription and current product count in parallel
  const [subscription, currentProductCount] = await Promise.all([
    Subscription.findOne({ tenantId, status: 'active' }).populate('packageId').lean(),
    Product.countDocuments({ tenantId }),
  ]);
  if (!subscription) {
    throw new CustomError(403, 'No active subscription found. Please subscribe to a plan to continue.');
  }

  // If packageId is null, it represents the Free Tier which has a limit of 20 products
  const productLimit = subscription.packageId ? (subscription.packageId as any).productLimit : 20;

  if (currentProductCount >= productLimit) {
    throw new CustomError(403, `Product limit reached. Your current plan allows up to ${productLimit} products. Please upgrade to add more.`);
  }

  const result = await Product.create(payload);
  void CacheInvalidation.invalidateProduct(tenantId.toString(), result._id.toString(), result.slug);
  void CacheInvalidation.invalidateMerchantDashboard(tenantId.toString());
  return result;
};

// SECURITY FIX: getAllProducts is now scoped to super_admin use only (called from its controller with proper guard)
const getAllProducts = async (): Promise<IProduct[]> => {
  const result = await Product.find({});
  return result;
};

const getMyProducts = async (tenantId: string, query: any): Promise<{ data: IProduct[], meta: any }> => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { search, sortBy, sortOrder, categoryId, status } = query;

  const filter: any = { tenantId: new Types.ObjectId(tenantId) };
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { shortDescription: { $regex: search, $options: 'i' } },
    ];
  }

  if (categoryId && categoryId !== 'all') {
    filter.categoryId = new Types.ObjectId(categoryId);
  }

  if (status) {
    filter.status = status;
  }

  // SECURITY FIX: Whitelist sortBy to prevent prototype pollution / NoSQL injection
  const sortCondition: any = {};
  const safeSortBy = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
  sortCondition[safeSortBy] = sortOrder === 'asc' ? 1 : -1;

  const tenantObjId = new Types.ObjectId(tenantId);
  const [data, total, statsAgg] = await Promise.all([
    Product.find(filter)
      .populate('categoryId')
      .sort(sortCondition)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
    Product.aggregate([
      { $match: { tenantId: tenantObjId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'ACTIVE'] }, 1, 0] } },
          lowStock: {
            $sum: {
              $cond: [
                { $and: [{ $gt: [{ $ifNull: ['$stock', 0] }, 0] }, { $lte: [{ $ifNull: ['$stock', 0] }, 3] }] },
                1,
                0,
              ],
            },
          },
          outOfStock: {
            $sum: { $cond: [{ $lte: [{ $ifNull: ['$stock', 0] }, 0] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const rawStats = statsAgg[0] || {};

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      stats: {
        total: rawStats.total || 0,
        active: rawStats.active || 0,
        lowStock: rawStats.lowStock || 0,
        outOfStock: rawStats.outOfStock || 0,
      },
    }
  };
};

const getProductsByTenant = async (tenantId: string, query: any): Promise<{ data: IProduct[], meta: any }> => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { search, sortBy, sortOrder, categoryId } = query;

  const filter: any = { tenantId: new Types.ObjectId(tenantId), status: 'ACTIVE' };
  
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { shortDescription: { $regex: search, $options: 'i' } },
    ];
  }

  if (categoryId && categoryId !== 'all') {
    filter.categoryId = new Types.ObjectId(categoryId);
  }

  const sortCondition: any = {};
  const safeSortBy = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
  sortCondition[safeSortBy] = sortOrder === 'asc' ? 1 : -1;

  const tenantObjId = new Types.ObjectId(tenantId);
  const [data, total, statsAgg] = await Promise.all([
    Product.find(filter)
      .populate('categoryId')
      .sort(sortCondition)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
    Product.aggregate([
      { $match: { tenantId: tenantObjId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'ACTIVE'] }, 1, 0] } },
          lowStock: {
            $sum: {
              $cond: [
                { $and: [{ $gt: [{ $ifNull: ['$stock', 0] }, 0] }, { $lte: [{ $ifNull: ['$stock', 0] }, 3] }] },
                1,
                0,
              ],
            },
          },
          outOfStock: {
            $sum: { $cond: [{ $lte: [{ $ifNull: ['$stock', 0] }, 0] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const rawStats = statsAgg[0] || {};

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      stats: {
        total: rawStats.total || 0,
        active: rawStats.active || 0,
        lowStock: rawStats.lowStock || 0,
        outOfStock: rawStats.outOfStock || 0,
      },
    }
  };
};

const getBestsellingProducts = async (tenantId: string, limit: number = 8): Promise<IProduct[]> => {
  const result = await Product.find({ 
    tenantId: new Types.ObjectId(tenantId), 
    status: 'ACTIVE',
    salesCount: { $gt: 20 },
    stock: { $gt: 0 }
  })
    .populate('categoryId')
    .sort({ salesCount: -1, createdAt: -1 })
    .limit(limit);
  return result;
};

const getSingleProduct = async (id: string): Promise<IProduct | null> => {
  const result = await Product.findById(id).populate('categoryId');
  return result;
};

// SECURITY FIX (IDOR): Always scope update to the caller's tenantId — prevents cross-tenant manipulation
const updateProduct = async (id: string, tenantId: string, payload: Partial<IProduct>): Promise<IProduct | null> => {
  const result = await Product.findOneAndUpdate(
    { _id: id, tenantId: new Types.ObjectId(tenantId) },
    payload,
    { returnDocument: 'after' }
  );
  if (!result) {
    throw new CustomError(404, 'Product not found or you do not have permission to update it');
  }
  void CacheInvalidation.invalidateProduct(tenantId.toString(), id, result.slug);
  void CacheInvalidation.invalidateMerchantDashboard(tenantId.toString());
  return result;
};

// SECURITY FIX (IDOR): Always scope delete to the caller's tenantId — prevents cross-tenant deletion
const deleteProduct = async (id: string, tenantId: string): Promise<IProduct | null> => {
  const result = await Product.findOneAndDelete({ _id: id, tenantId: new Types.ObjectId(tenantId) });
  if (!result) {
    throw new CustomError(404, 'Product not found or you do not have permission to delete it');
  }
  
  if (result.images && result.images.length > 0) {
    MediaService.deleteImages(result.images, { tenantId, reason: 'product_delete' }).catch((err) =>
      console.error('Media product delete error:', err)
    );
  }

  void CacheInvalidation.invalidateProduct(tenantId.toString(), id, result.slug);
  void CacheInvalidation.invalidateMerchantDashboard(tenantId.toString());
  return result;
};

// FEATURE: Delete all products by tenant (for super admin)
const deleteAllProductsByTenant = async (tenantId: string): Promise<any> => {
  // Use lean() and select() to prevent Out of Memory (OOM) on large catalogs
  const [products, categories] = await Promise.all([
    Product.find({ tenantId: new Types.ObjectId(tenantId) }).select('images').lean(),
    Category.find({ tenantId: new Types.ObjectId(tenantId) }).select('image').lean()
  ]);

  const imagesToDelete: any[] = [];
  products.forEach((p) => {
    p.images?.forEach((img) => {
      if (img?.public_id || img?.secure_url) imagesToDelete.push(img);
    });
  });

  categories.forEach((c: any) => {
    if (c.image?.public_id || c.image?.secure_url) imagesToDelete.push(c.image);
  });

  // Delete products and categories from database
  const result = await Product.deleteMany({ tenantId: new Types.ObjectId(tenantId) });
  await Category.deleteMany({ tenantId: new Types.ObjectId(tenantId) });
  void CacheInvalidation.clearStoreCache(tenantId.toString());
  
  // Delete all collected images via provider-aware MediaService
  if (imagesToDelete.length > 0) {
    MediaService.deleteImages(imagesToDelete, {
      tenantId,
      allowAnyTenant: true,
      reason: 'tenant_delete_all_products',
    }).catch((err) =>
      console.error('Background media bulk delete error:', err)
    );
  }
  
  return result;
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getMyProducts,
  getProductsByTenant,
  getBestsellingProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  deleteAllProductsByTenant,
};
