import { getRedisClient, withRedisTimeout } from '../../infrastructure/redis/redis.client';
import { CacheGroup, recordCacheInvalidation } from '../../infrastructure/redis/redis.metrics';
import { CacheKeys } from './cache.keys';
import { CacheService } from './cache.service';
import { CACHE_TTL } from './cache.ttl';

/**
 * Safely deletes keys matching a prefix using SCAN (never KEYS *).
 * Used only for targeted admin/store clears, never on hot request paths.
 */
const scanAndDeletePrefix = async (pattern: string, group: CacheGroup = 'other'): Promise<number> => {
  const client = getRedisClient();
  if (!client) return 0;

  let deleted = 0;
  try {
    let cursor = '0';
    let iterations = 0;
    const maxIterations = 200; // Safety bound

    do {
      const reply = await client.scan(cursor, {
        MATCH: pattern,
        COUNT: 100,
      });
      cursor = String(reply.cursor);
      if (reply.keys.length > 0) {
        deleted += await client.del(reply.keys);
      }
      iterations++;
    } while (cursor !== '0' && iterations < maxIterations);

    if (deleted > 0) {
      recordCacheInvalidation(group, deleted);
    }
  } catch {
    // Fail open
  }
  return deleted;
};

export const CacheInvalidation = {
  async invalidateProductListings(storeId: string): Promise<void> {
    if (!storeId) return;
    await CacheService.bumpVersion(CacheKeys.storeProductVersion(storeId));
    recordCacheInvalidation('product', 1);
  },

  async invalidateProduct(storeId: string, productId?: string, slug?: string): Promise<void> {
    if (!storeId) return;
    const keys: string[] = [];
    if (productId) keys.push(CacheKeys.storeProductById(storeId, productId));
    if (slug) keys.push(CacheKeys.storeProductBySlug(storeId, slug));
    await Promise.all([
      keys.length ? CacheService.delMany(keys) : Promise.resolve(0),
      CacheService.bumpVersion(CacheKeys.storeProductVersion(storeId)),
    ]);
    recordCacheInvalidation('product', keys.length + 1);
  },

  /**
   * Write-through update: updates stock, salesCount, and variants directly inside
   * existing Redis product detail caches so single product pages show real-time stock
   * with 0 extra MongoDB hits and without wiping unrelated product caches.
   */
  async syncProductStockInCache(
    storeId: string,
    products: Array<{
      _id: any;
      slug?: string;
      stock?: number;
      salesCount?: number;
      variants?: any[];
    }>
  ): Promise<void> {
    if (!storeId || !Array.isArray(products) || products.length === 0) return;

    await Promise.all(
      products.map(async (prod) => {
        const pid = String(prod._id);
        const candidateKeys = [CacheKeys.storeProductById(storeId, pid)];
        if (prod.slug) {
          candidateKeys.push(CacheKeys.storeProductBySlug(storeId, prod.slug));
        }

        await Promise.all(
          candidateKeys.map(async (key) => {
            const cached = await CacheService.get<any>(key, {
              group: 'product',
              silent: true,
            });
            if (!cached || cached.__notFound) return;

            const updatedCache = {
              ...cached,
              stock: prod.stock,
              ...(typeof prod.salesCount === 'number' ? { salesCount: prod.salesCount } : {}),
              ...(Array.isArray(prod.variants) ? { variants: prod.variants } : {}),
            };
            await CacheService.set(key, updatedCache, {
              group: 'product',
              ttlSeconds: CACHE_TTL.PRODUCT_DETAIL,
            });
          })
        );
      })
    );
  },

  async invalidateCategory(storeId: string, categoryId?: string): Promise<void> {
    if (!storeId) return;
    const keys: string[] = [CacheKeys.storeActiveCategoryIds(storeId)];
    if (categoryId) keys.push(CacheKeys.storeCategoryById(storeId, categoryId));
    await Promise.all([
      CacheService.delMany(keys),
      CacheService.bumpVersion(CacheKeys.storeCategoryVersion(storeId)),
      // Category status/name changes also affect storefront product listings & active category filters
      CacheService.bumpVersion(CacheKeys.storeProductVersion(storeId)),
    ]);
    recordCacheInvalidation('category', keys.length + 2);
  },

  async invalidateStoreHomepage(storeId: string): Promise<void> {
    if (!storeId) return;
    await Promise.all([
      CacheService.bumpVersion(CacheKeys.storeProductVersion(storeId)),
      CacheService.bumpVersion(CacheKeys.storeCategoryVersion(storeId)),
      CacheService.delMany([
        CacheKeys.storeTheme(storeId),
        CacheKeys.storeInfo(storeId),
        CacheKeys.storeActiveCategoryIds(storeId),
      ]),
    ]);
    recordCacheInvalidation('storefront', 3);
  },

  async invalidateStoreSettings(storeId: string, slugOrHosts: string[] = []): Promise<void> {
    if (!storeId) return;
    const keys: string[] = [
      CacheKeys.storeTheme(storeId),
      CacheKeys.storeInfo(storeId),
      CacheKeys.storeStatus(storeId),
      CacheKeys.storeSubscription(storeId),
    ];
    for (const host of slugOrHosts) {
      if (host) {
        keys.push(CacheKeys.tenantLookup(host));
        keys.push(CacheKeys.corsCustomDomain(host));
        keys.push(CacheKeys.storeInfo(host));
        keys.push(CacheKeys.storeTrackingConfig(host));
      }
    }
    await CacheService.delMany(keys);
    recordCacheInvalidation('storefront', keys.length);
  },

  async invalidateSubscription(storeId: string, slugOrHosts: string[] = []): Promise<void> {
    if (!storeId) return;
    const keys: string[] = [
      CacheKeys.storeMySubscription(storeId),
      CacheKeys.storeMyExpiredSubscription(storeId),
      CacheKeys.storeSubscription(storeId),
      CacheKeys.storeStatus(storeId),
    ];
    for (const host of slugOrHosts) {
      if (host) {
        keys.push(CacheKeys.storeTrackingConfig(host));
      }
    }
    await Promise.all([
      CacheService.delMany(keys),
      CacheService.bumpVersion(CacheKeys.adminTenantsVersion()),
      CacheService.bumpVersion(CacheKeys.adminAddonRequestsVersion()),
      scanAndDeletePrefix(`merchant:${storeId.toLowerCase()}:*`, 'merchant_dashboard'),
      CacheService.delMany([
        CacheKeys.adminDashboardSuperStats(),
        CacheKeys.adminAffiliateOverview(),
        CacheKeys.publicPlatformStats(),
      ]),
    ]);
    recordCacheInvalidation('merchant_dashboard', keys.length);
  },

  async invalidateAllSubscriptions(): Promise<void> {
    await Promise.all([
      scanAndDeletePrefix('store:*:my-subscription', 'merchant_dashboard'),
      scanAndDeletePrefix('store:*:my-expired-subscription', 'merchant_dashboard'),
      scanAndDeletePrefix('store:*:subscription', 'storefront'),
      scanAndDeletePrefix('store:*:status', 'storefront'),
      scanAndDeletePrefix('store:tracking:*', 'storefront'),
      scanAndDeletePrefix('admin:dashboard:*', 'admin_dashboard'),
      CacheService.bumpVersion(CacheKeys.adminTenantsVersion()),
      CacheService.bumpVersion(CacheKeys.adminAddonRequestsVersion()),
    ]);
    recordCacheInvalidation('merchant_dashboard', 1);
  },

  async invalidateAdminTenants(): Promise<void> {
    await CacheService.bumpVersion(CacheKeys.adminTenantsVersion());
    recordCacheInvalidation('admin_dashboard', 1);
  },

  async invalidateAdminAddonRequests(): Promise<void> {
    await CacheService.bumpVersion(CacheKeys.adminAddonRequestsVersion());
    recordCacheInvalidation('admin_dashboard', 1);
  },

  async invalidateMerchantReferral(storeId: string): Promise<void> {
    if (!storeId) return;
    await CacheService.del(CacheKeys.merchantReferralSummary(storeId));
    recordCacheInvalidation('merchant_dashboard', 1);
  },

  async invalidateMerchantDashboard(storeId: string): Promise<void> {
    if (!storeId) return;
    await scanAndDeletePrefix(`merchant:${storeId.toLowerCase()}:*`, 'merchant_dashboard');
  },

  async invalidateAdminDashboard(): Promise<void> {
    const keys = [
      CacheKeys.adminDashboardSuperStats(),
      CacheKeys.adminAffiliateOverview(),
      CacheKeys.publicPlatformStats(),
    ];
    await Promise.all([
      CacheService.delMany(keys),
      CacheService.bumpVersion(CacheKeys.adminTenantsVersion()),
      CacheService.bumpVersion(CacheKeys.adminAddonRequestsVersion()),
      scanAndDeletePrefix('admin:dashboard:*', 'admin_dashboard'),
    ]);
    recordCacheInvalidation('admin_dashboard', keys.length);
  },

  async invalidateAffiliateDashboard(affiliateId?: string): Promise<void> {
    const promises: Promise<unknown>[] = [
      CacheService.delMany([CacheKeys.affiliatePublicConfig(), CacheKeys.adminAffiliateOverview()]),
    ];
    if (affiliateId) {
      promises.push(scanAndDeletePrefix(`affiliate:${affiliateId.toLowerCase()}:*`, 'affiliate_dashboard'));
    } else {
      promises.push(scanAndDeletePrefix('affiliate:*', 'affiliate_dashboard'));
    }
    await Promise.all(promises);
    recordCacheInvalidation('affiliate_dashboard', 1);
  },

  async clearStoreCache(storeId: string): Promise<number> {
    if (!storeId) return 0;
    const sid = storeId.toLowerCase();
    const [a, b] = await Promise.all([
      scanAndDeletePrefix(`store:${sid}:*`, 'storefront'),
      scanAndDeletePrefix(`merchant:${sid}:*`, 'merchant_dashboard'),
    ]);
    return a + b;
  },

  async clearCacheGroup(
    group: 'product' | 'category' | 'storefront' | 'merchant_dashboard' | 'admin_dashboard' | 'affiliate_dashboard' | 'auth_tenant'
  ): Promise<number> {
    switch (group) {
      case 'product':
        return scanAndDeletePrefix('store:*:product*', 'product');
      case 'category':
        return scanAndDeletePrefix('store:*:categor*', 'category');
      case 'storefront':
        return scanAndDeletePrefix('store:*', 'storefront');
      case 'merchant_dashboard':
        return scanAndDeletePrefix('merchant:*', 'merchant_dashboard');
      case 'admin_dashboard':
        return scanAndDeletePrefix('admin:*', 'admin_dashboard');
      case 'affiliate_dashboard':
        return scanAndDeletePrefix('affiliate:*', 'affiliate_dashboard');
      case 'auth_tenant': {
        const [a, b] = await Promise.all([
          scanAndDeletePrefix('auth:*', 'auth_tenant'),
          scanAndDeletePrefix('tenant:*', 'auth_tenant'),
        ]);
        return a + b;
      }
      default:
        return 0;
    }
  },

  async clearAllCache(): Promise<boolean> {
    const ok = await withRedisTimeout<boolean>(async (client) => {
      await client.flushDb();
      return true;
    }, false);
    if (ok) recordCacheInvalidation('other', 1);
    return ok;
  },
};
