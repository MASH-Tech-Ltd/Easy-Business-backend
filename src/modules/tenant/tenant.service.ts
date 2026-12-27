import { ITenant } from "./tenant.interface";
import { Tenant } from "./tenant.model";
import { normalizeSubdomain, validateSubdomainFormat } from "./subdomain.utils";
import { User } from "../auth/auth.model";
import CustomError from "../../helpers/CustomError";
import { MediaService } from '../media/media.service';
import { paginationHelper } from "../../helpers/paginationHelper";
import { Subscription } from "../subscription/subscription.model";
import { SubscriptionService } from "../subscription/subscription.service";
import { Order } from "../order/order.model";
import { Courier } from "../courier/courier.model";
import { FraudCheck } from "../fraudCheck/fraudCheck.model";
import { Category } from "../category/category.model";
import { Product } from "../product/product.model";
import { Referral, ReferralUsage, ReferralReward, ReferralWithdrawal } from "../referral/referral.model";
import { Theme } from "../theme/theme.model";
import mongoose from "mongoose";
import axios from "axios";
import config from "../../config";
import { CacheInvalidation } from "../../services/cache/cache.invalidation";
import { CacheService } from "../../services/cache/cache.service";
import { CacheKeys } from "../../services/cache/cache.keys";

const notifyTenantUpdate = async (tenantId?: string, deletedUserIds: string[] = []) => {
  try {
    const io = require('../../socket').getIO();
    const { User } = require('../auth/auth.model');
    const superAdmins = await User.find({ role: 'super_admin' });
    for (const admin of superAdmins) {
      io.to('user_' + admin._id.toString()).emit('refresh_tenants');
    }
    if (tenantId) {
      // If merchant was deleted, immediately inform their users and tenant socket room
      for (const uid of deletedUserIds) {
        io.to('user_' + uid).emit('account_deleted');
      }
      io.to('tenant_' + tenantId).emit('account_deleted');

      const tenant = await Tenant.findById(tenantId);
      if (tenant) {
        void CacheInvalidation.invalidateStoreSettings(tenantId, [
          tenant.slug,
          tenant.domain || '',
          tenant.customDomain || '',
        ]);
        void CacheInvalidation.invalidateMerchantDashboard(tenantId);
        void CacheInvalidation.invalidateAdminDashboard();
        const event = tenant?.status === 'banned' ? 'account_banned' : 'account_status_changed';
        if (tenant.ownerId) {
          io.to('user_' + tenant.ownerId.toString()).emit(event);
        }
        // ownerId is not always set on tenants, so also notify every user of this tenant
        const tenantUsers = await User.find({ tenantId }).select('_id').lean();
        for (const u of tenantUsers) {
          io.to('user_' + u._id.toString()).emit(event);
        }
      }
    }
  } catch (error) {}
};

const createTenant = async (payload: any): Promise<ITenant> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Create the tenant
    const baseSlug = payload.subdomain || payload.tenantName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const uniqueSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

    const tenantPayload: any = {
      name: payload.tenantName,
      logo: payload.logo,
      status: 'active',
      slug: uniqueSlug,
    };

    if (payload.domain && payload.domain.trim() !== '') {
      tenantPayload.domain = payload.domain;
    }

    const newTenant: any = await Tenant.create([tenantPayload], { session });

    // 2. Create the tenant admin user
    const adminUser: any = await User.create(
      [
        {
          name: payload.adminName,
          email: payload.adminEmail,
          password: payload.adminPassword,
          role: "tenant_admin",
          tenantId: newTenant[0]._id,
        },
      ],
      { session },
    );

    // 3. Update tenant with ownerId
    newTenant[0].ownerId = adminUser[0]._id;
    await newTenant[0].save({ session });

    // 4. Create a 5-day free trial subscription (first-time only, no package required)
    const trialStart = new Date();
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 5);

    await Subscription.create([{
      tenantId: newTenant[0]._id,
      startDate: trialStart,
      endDate: trialEnd,
      status: 'active',
      isTrial: true,
    }], { session });

    await session.commitTransaction();
    session.endSession();

    return newTenant[0];
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const getAllTenants = async (
  query: any,
): Promise<{ data: any[]; meta: any }> => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { search, sortBy, sortOrder, storeType = 'all', statusFilter = 'all' } = query || {};

  const ver = await CacheService.getVersion(CacheKeys.adminTenantsVersion());
  const cacheKey = CacheKeys.adminTenantsList(ver, {
    page,
    limit,
    search: typeof search === 'string' ? search.trim().toLowerCase() : '',
    sortBy: sortBy || 'createdAt',
    sortOrder: sortOrder || 'desc',
    storeType: String(storeType),
    statusFilter: String(statusFilter),
  });

  const { value } = await CacheService.getOrSet(
    cacheKey,
    async () => {
      const filter: any = {};
      if (storeType === 'real') {
        filter.isPlatformDemo = { $ne: true };
      } else if (storeType === 'demo') {
        filter.isPlatformDemo = true;
      }

      if (statusFilter === 'online') {
        filter.isOnline = true;
      } else if (statusFilter === 'offline') {
        filter.isOnline = false;
      } else if (statusFilter === 'suspended') {
        filter.status = { $ne: 'active' };
      } else if (['expired', 'active_plan', 'trial', 'paid'].includes(statusFilter)) {
        const now = new Date();
        const latestSubs = await Subscription.aggregate([
          { $sort: { createdAt: -1 } },
          {
            $group: {
              _id: '$tenantId',
              status: { $first: '$status' },
              isTrial: { $first: '$isTrial' },
              endDate: { $first: '$endDate' },
            },
          },
        ]);
        const matchingIds = latestSubs
          .filter((sub: any) => {
            const isExpired = sub.status === 'expired' || (sub.endDate && new Date(sub.endDate) < now);
            const isActive = sub.status === 'active' && (!sub.endDate || new Date(sub.endDate) >= now);
            if (statusFilter === 'expired') return isExpired;
            if (statusFilter === 'active_plan') return isActive;
            if (statusFilter === 'trial') return sub.isTrial === true;
            if (statusFilter === 'paid') return sub.isTrial === false && isActive;
            return true;
          })
          .map((sub: any) => sub._id);
        filter._id = { $in: matchingIds };
      }

      if (search) {
        const trimmedSearch = String(search).trim();
        filter.$or = [
          { name: { $regex: trimmedSearch, $options: "i" } },
          { domain: { $regex: trimmedSearch, $options: "i" } },
          { slug: { $regex: trimmedSearch, $options: "i" } },
        ];
      }

      // Keep real merchant stores at the top (latest) and place Platform Demo stores after them
      const sortCondition: any = { isPlatformDemo: 1 };
      if (sortBy) {
        sortCondition[sortBy] = sortOrder === "asc" ? 1 : -1;
      } else {
        sortCondition["createdAt"] = -1;
      }

      // Do NOT run sequential `.populate("ownerId")` here — batch-load owners once in parallel below!
      const [data, total] = await Promise.all([
        Tenant.find(filter)
          .sort(sortCondition)
          .skip(skip)
          .limit(limit)
          .lean(),
        Tenant.countDocuments(filter),
      ]);

      const tenantIds = data.map((t) => t._id);
      const ownerIds = Array.from(
        new Set(
          data
            .map((t: any) => (t.ownerId ? String(t.ownerId) : ''))
            .filter(Boolean)
        )
      );

      const [subscriptions, productCounts, categoryCounts, ownerDocs] = await Promise.all([
        tenantIds.length > 0
          ? Subscription.find({ tenantId: { $in: tenantIds } })
              .select('tenantId packageId status isTrial startDate endDate createdAt')
              .sort({ createdAt: -1 })
              .populate('packageId', 'name price billingCycle durationDays features limits')
              .lean()
          : Promise.resolve([]),
        tenantIds.length > 0
          ? Product.aggregate([
              { $match: { tenantId: { $in: tenantIds } } },
              { $group: { _id: '$tenantId', count: { $sum: 1 } } },
            ])
          : Promise.resolve([]),
        tenantIds.length > 0
          ? Category.aggregate([
              { $match: { tenantId: { $in: tenantIds } } },
              { $group: { _id: '$tenantId', count: { $sum: 1 } } },
            ])
          : Promise.resolve([]),
        ownerIds.length > 0
          ? User.find({ _id: { $in: ownerIds } })
              .select('_id name email phone role avatar address details createdAt +fcmTokens lastLoginAt lastLoginIp lastLoginDevice loginDevices')
              .lean()
          : Promise.resolve([]),
      ]);

      const ownerMap = new Map<string, any>();
      const fcmCountMap = new Map<string, number>();
      const ownerLoginMap = new Map<string, { lastLoginAt?: Date; lastLoginIp?: string; lastLoginDevice?: string; loginDevices?: any[] }>();

      ownerDocs.forEach((u: any) => {
        const uid = u._id.toString();
        const { fcmTokens, ...safeOwner } = u;
        ownerMap.set(uid, safeOwner);
        fcmCountMap.set(uid, Array.isArray(fcmTokens) ? fcmTokens.length : 0);
        if (u.lastLoginAt || u.lastLoginDevice || u.lastLoginIp || (Array.isArray(u.loginDevices) && u.loginDevices.length > 0)) {
          ownerLoginMap.set(uid, {
            lastLoginAt: u.lastLoginAt,
            lastLoginIp: u.lastLoginIp,
            lastLoginDevice: u.lastLoginDevice,
            loginDevices: Array.isArray(u.loginDevices) ? u.loginDevices : [],
          });
        }
      });

      const subsByTenantMap = new Map<string, any[]>();
      for (const s of subscriptions) {
        const key = s.tenantId ? s.tenantId.toString() : '';
        if (!key) continue;
        let arr = subsByTenantMap.get(key);
        if (!arr) {
          arr = [];
          subsByTenantMap.set(key, arr);
        }
        arr.push(s);
      }

      const productMap = new Map<string, number>();
      productCounts.forEach((p) => productMap.set(p._id.toString(), p.count));

      const categoryMap = new Map<string, number>();
      categoryCounts.forEach((c) => categoryMap.set(c._id.toString(), c.count));

      const nowTime = Date.now();
      const dataWithPackages = data.map((tenant) => {
        const tIdStr = tenant._id.toString();
        const tenantSubs = subsByTenantMap.get(tIdStr) || [];

        const currentSub = tenantSubs.find((s) => {
          const start = new Date(s.startDate).getTime();
          const end = new Date(s.endDate).getTime();
          return s.status === 'active' && start <= nowTime && end >= nowTime;
        });
        const futureSub = tenantSubs.find((s) => {
          const start = new Date(s.startDate).getTime();
          return (s.status === 'active' || s.status === 'pending') && start > nowTime;
        });
        const sub = currentSub || tenantSubs.find((s) => s.status === 'active') || tenantSubs[0];
        const isRenewed = Boolean(currentSub && futureSub);
        const extendedEndDate = futureSub ? futureSub.endDate : sub?.endDate;

        const ownerIdStr = (tenant as any).ownerId ? String((tenant as any).ownerId) : '';
        const populatedOwner = ownerIdStr ? (ownerMap.get(ownerIdStr) || null) : null;
        const loginInfo = ownerIdStr ? ownerLoginMap.get(ownerIdStr) : undefined;

        return {
          ...tenant,
          ownerId: populatedOwner,
          isOnline: tenant.isOnline !== false,
          isOnlineByAdmin: tenant.isOnlineByAdmin !== false,
          totalProducts: productMap.get(tIdStr) || 0,
          totalCategories: categoryMap.get(tIdStr) || 0,
          fcmTokenCount: ownerIdStr ? (fcmCountMap.get(ownerIdStr) || 0) : 0,
          maxFcmTokens: 2,
          lastLoginAt: loginInfo?.lastLoginAt || populatedOwner?.lastLoginAt || null,
          lastLoginIp: loginInfo?.lastLoginIp || populatedOwner?.lastLoginIp || null,
          lastLoginDevice: loginInfo?.lastLoginDevice || populatedOwner?.lastLoginDevice || null,
          loginDevices: loginInfo?.loginDevices || [],
          package: sub && sub.packageId ? sub.packageId : null,
          subscription: sub ? {
            _id: sub._id,
            status: sub.status,
            isTrial: sub.isTrial,
            startDate: sub.startDate,
            endDate: sub.endDate,
            isRenewed,
            extendedEndDate,
            packageName: (sub.packageId as any)?.name || (sub.isTrial ? 'Free Trial' : 'Custom Plan'),
          } : null,
        };
      });

      return {
        data: dataWithPackages,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
    {
      group: 'admin_dashboard',
      ttlSeconds: 45,
    }
  );

  return value;
};

const getMyStore = async (tenantId: string) => {
  const store = await Tenant.findById(tenantId).populate('ownerId', 'name email').lean();
  if (!store) {
    throw new CustomError(404, 'Store not found');
  }

  // Auto-check Cloudflare status in background if domain is pending (non-blocking)
  if (store.domainStatus === 'pending' && store.customDomain && config.cloudflare.zoneId && config.cloudflare.apiToken) {
    const customDomain = store.customDomain;
    setImmediate(async () => {
      try {
        const bare = customDomain.replace(/^www\./, '').trim().toLowerCase();
        const candidateHostnames = Array.from(new Set([customDomain, `www.${bare}`, bare]));

        for (const host of candidateHostnames) {
          const getRes = await axios.get(
            `https://api.cloudflare.com/client/v4/zones/${config.cloudflare.zoneId}/custom_hostnames?hostname=${host}`,
            {
              headers: {
                Authorization: `Bearer ${config.cloudflare.apiToken}`,
                'Content-Type': 'application/json'
              },
              timeout: 4000,
            }
          );
          const cfData = getRes.data?.result?.[0];
          if (cfData && cfData.status === 'active') {
            await Tenant.updateOne(
              { _id: tenantId },
              { $set: { customDomain: cfData.hostname, domainStatus: 'active' } }
            );
            break;
          }
        }
      } catch (err) {
        console.error('Failed to auto-check domain status in background', err);
      }
    });
  }

  return store;
};

const updateMyStore = async (tenantId: string, payload: any) => {
  const existingStore = await Tenant.findById(tenantId);
  if (!existingStore) {
    throw new CustomError(404, 'Store not found');
  }

  let targetOnline: boolean | undefined = undefined;
  if (payload.isOnline !== undefined) {
    targetOnline = payload.isOnline === true || payload.isOnline === 'true';
  }

  if (targetOnline !== undefined) {
    const isOnlineByAdmin = existingStore.isOnlineByAdmin !== false;
    if (!isOnlineByAdmin && targetOnline === true) {
      throw new CustomError(
        403,
        'Your store has been set offline by Super Admin. Please contact support to reactivate your storefront.'
      );
    }
    payload.isOnline = targetOnline;
  }

  const updatedStore = await Tenant.findByIdAndUpdate(tenantId, payload, { returnDocument: 'after', strict: false });
  if (!updatedStore) {
    throw new CustomError(404, 'Store not found');
  }

  void CacheInvalidation.invalidateStoreSettings(String(tenantId), [
    updatedStore.slug,
    updatedStore.domain || '',
    updatedStore.customDomain || '',
  ]);

  // Automatically keep Theme footer contactInfo and policies in sync with Profile store settings
  try {
    const themeUpdate: any = {};
    if (payload.contactEmail !== undefined) themeUpdate['footer.contactInfo.email'] = payload.contactEmail;
    if (payload.contactPhone !== undefined) themeUpdate['footer.contactInfo.phone'] = payload.contactPhone;
    if (payload.contactAddress !== undefined) themeUpdate['footer.contactInfo.address'] = payload.contactAddress;
    if (Object.keys(themeUpdate).length > 0) {
      await Theme.findOneAndUpdate(
        { tenantId },
        { $set: themeUpdate },
        { upsert: true }
      );
    }
  } catch (syncErr) {
    console.error("Failed to auto-sync Theme footer with Profile settings:", syncErr);
  }

  return updatedStore;
};

const updateSlug = async (tenantId: string, newSlug: string) => {
  if (!newSlug) throw new CustomError(400, 'New subdomain name is required');
  
  // Convert to valid slug and check format / reserved names
  const formattedSlug = normalizeSubdomain(newSlug);
  const validation = validateSubdomainFormat(formattedSlug);
  if (!validation.valid) {
    throw new CustomError(400, validation.message || 'Invalid subdomain name');
  }

  const tenant = await Tenant.findById(tenantId);
  if (!tenant) throw new CustomError(404, 'Store not found');

  if (tenant.slug === formattedSlug) {
    throw new CustomError(400, 'This is already your active subdomain');
  }

  const existing = await Tenant.findOne({ slug: formattedSlug }).select('_id').lean();
  if (existing) {
    throw new CustomError(400, 'This subdomain name already exists. Please choose another one.');
  }

  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  if (!tenant.slugChanges) tenant.slugChanges = [];
  
  // Filter only changes within the last 24 hours
  tenant.slugChanges = tenant.slugChanges.filter(date => new Date(date) > oneDayAgo);
  
  if (tenant.slugChanges.length >= 2) {
    throw new CustomError(400, 'You can only change your subdomain 2 times per day.');
  }

  tenant.slugChanges.push(now);
  tenant.slug = formattedSlug;
  await tenant.save();

  return tenant;
};

const addCustomDomain = async (tenantId: string, customDomain: string) => {
  if (!customDomain) {
    throw new CustomError(400, 'Custom domain is required');
  }

  // Clean and sanitize input
  customDomain = customDomain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');

  // Behind-the-scenes: always normalize to www. so apex domains don't cause
  // CNAME mismatch / Cloudflare pending-forever issues.
  if (!customDomain.startsWith('www.')) {
    customDomain = `www.${customDomain}`;
  }

  // Ensure Cloudflare config exists
  if (!config.cloudflare.zoneId || !config.cloudflare.apiToken) {
    throw new CustomError(500, 'Cloudflare configuration is missing on the server');
  }

  const bare = customDomain.replace(/^www\./, '');
  const candidateHostnames = Array.from(new Set([customDomain, `www.${bare}`, bare]));

  // First check if this domain (or its www variant) already exists in Cloudflare
  try {
    for (const host of candidateHostnames) {
      const getRes = await axios.get(
        `https://api.cloudflare.com/client/v4/zones/${config.cloudflare.zoneId}/custom_hostnames?hostname=${host}`,
        {
          headers: {
            Authorization: `Bearer ${config.cloudflare.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      const cfData = getRes.data?.result?.[0];
      if (cfData) {
        const domainStatus = cfData.status === 'active' ? 'active' : 'pending';
        const validationRecords = [...(cfData?.ssl?.validation_records || [])];
        if (cfData?.ownership_verification) {
          validationRecords.push({
            txt_name: cfData.ownership_verification.name,
            txt_value: cfData.ownership_verification.value
          });
        }
        if (cfData?.ownership_verification_http) {
          validationRecords.push({
            http_url: cfData.ownership_verification_http.http_url,
            http_body: cfData.ownership_verification_http.http_body
          });
        }

        const updatedStore = await Tenant.findByIdAndUpdate(tenantId, {
          customDomain: cfData.hostname,
          domainStatus: domainStatus,
          sslValidationRecords: validationRecords
        }, { returnDocument: 'after' });

        if (!updatedStore) throw new CustomError(404, 'Store not found');

        return {
          store: updatedStore,
          records: validationRecords,
          isRetry: true,
          status: domainStatus
        };
      }
    }
  } catch (err) {
    console.error('Error checking existing Cloudflare hostnames:', err);
  }

  // If not found in Cloudflare, create new custom hostname
  try {
    const cfResponse = await axios.post(
      `https://api.cloudflare.com/client/v4/zones/${config.cloudflare.zoneId}/custom_hostnames`,
      {
        hostname: customDomain,
        ssl: {
          method: 'http',
          type: 'dv',
          settings: {
            http2: 'on',
            tls_1_3: 'on'
          }
        }
      },
      {
        headers: {
          Authorization: `Bearer ${config.cloudflare.apiToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const cfData = cfResponse.data.result;
    const validationRecords = [...(cfData?.ssl?.validation_records || [])];
    
    if (cfData?.ownership_verification) {
      validationRecords.push({
        txt_name: cfData.ownership_verification.name,
        txt_value: cfData.ownership_verification.value
      });
    }

    if (cfData?.ownership_verification_http) {
      validationRecords.push({
        http_url: cfData.ownership_verification_http.http_url,
        http_body: cfData.ownership_verification_http.http_body
      });
    }

    const updatedStore = await Tenant.findByIdAndUpdate(tenantId, {
      customDomain: customDomain,
      domainStatus: 'pending',
      sslValidationRecords: validationRecords
    }, { returnDocument: 'after' });

    if (!updatedStore) {
      throw new CustomError(404, 'Store not found');
    }

    return {
      store: updatedStore,
      records: validationRecords,
      status: 'pending'
    };
  } catch (error: any) {
    const errorMessage = error.response?.data?.errors?.[0]?.message || 'Failed to add custom domain via Cloudflare';
    console.error('Cloudflare Error:', error.response?.data || error.message);
    throw new CustomError(500, errorMessage);
  }
};

const removeCustomDomain = async (tenantId: string) => {
  const store = await Tenant.findById(tenantId);
  if (!store) {
    throw new CustomError(404, 'Store not found');
  }

  if (store.customDomain && config.cloudflare.zoneId && config.cloudflare.apiToken) {
    try {
      const getRes = await axios.get(
        `https://api.cloudflare.com/client/v4/zones/${config.cloudflare.zoneId}/custom_hostnames?hostname=${store.customDomain}`,
        {
          headers: {
            Authorization: `Bearer ${config.cloudflare.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      const cfData = getRes.data?.result?.[0];
      if (cfData?.id) {
        await axios.delete(
          `https://api.cloudflare.com/client/v4/zones/${config.cloudflare.zoneId}/custom_hostnames/${cfData.id}`,
          {
            headers: {
              Authorization: `Bearer ${config.cloudflare.apiToken}`,
              'Content-Type': 'application/json'
            }
          }
        );
      }
    } catch (err) {
      console.error('Failed to delete Cloudflare custom hostname:', err);
    }
  }

  (store as any).customDomain = undefined;
  (store as any).domainStatus = undefined;
  store.sslValidationRecords = [];
  await store.save();

  return store;
};

const getStoreInfoByDomain = async (domain: string) => {
  const bare = domain.replace(/^www\./, '').toLowerCase().trim();
  const prefix = bare.replace(/\.masheco\.com$/, '');
  const withMasheco = `${prefix}.masheco.com`;
  const store = await Tenant.findOne({
    $or: [
      { domain: bare },
      { domain: prefix },
      { domain: withMasheco },
      { slug: bare },
      { slug: prefix },
      { customDomain: bare },
      { customDomain: `www.${bare}` },
    ],
  });
  if (!store) {
    throw new CustomError(404, 'Store not found for domain');
  }
  return store;
};

const updateTenant = async (id: string, payload: Partial<ITenant>) => {
  if (payload.isOnline !== undefined) {
    (payload as any).isOnlineByAdmin = payload.isOnline;
  }

  const updateQuery: any = { $set: { ...payload } };
  const unsetQuery: any = {};

  if (updateQuery.$set.domain === '') {
    delete updateQuery.$set.domain;
    unsetQuery.domain = 1;
  }
  if (updateQuery.$set.customDomain === '') {
    delete updateQuery.$set.customDomain;
    unsetQuery.customDomain = 1;
  }

  if (Object.keys(unsetQuery).length > 0) {
    updateQuery.$unset = unsetQuery;
  }

  const updatedTenant = await Tenant.findByIdAndUpdate(id, updateQuery, { returnDocument: 'after', strict: false });
  if (!updatedTenant) {
    throw new CustomError(404, 'Tenant not found');
  }

  // A banned merchant loses all active sessions immediately
  if (payload.status === 'banned') {
    await User.updateMany({ tenantId: id }, { $set: { refreshTokens: [] } });
  }
  if (payload.status || payload.isOnline !== undefined) {
    await notifyTenantUpdate(id);
  }
  return updatedTenant;
};

const getTenantMetrics = async (tenantId: string, query?: any) => {
  let dateFilter: any = {};

  if (query) {
    const { filter, month, year, startDate, endDate } = query;
    if (filter === 'month' && month && year) {
      const start = new Date(parseInt(year), parseInt(month) - 1, 1);
      const end = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59, 999);
      dateFilter.createdAt = { $gte: start, $lte: end };
    } else if (filter === 'custom' && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.createdAt = { $gte: start, $lte: end };
    }
  }

  const baseFilter = { tenantId };
  const dateSpecificFilter = { tenantId, ...dateFilter };

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const tenantObjectId = new mongoose.Types.ObjectId(tenantId);
  const dateSpecificFilterAgg = { ...dateSpecificFilter, tenantId: tenantObjectId };

  const [
    totalOrders, 
    fraudChecks, 
    courierConfigs,
    totalCategories,
    activeCategories,
    totalProducts,
    activeProducts,
    subscription,
    revenueData,
    confirmedRevenueData,
    thisMonthRevenue,
    thisYearRevenue,
    pipelineData
  ] = await Promise.all([
    Order.countDocuments(dateSpecificFilter),
    FraudCheck.countDocuments(dateSpecificFilter),
    Courier.find(baseFilter),
    Category.countDocuments(dateSpecificFilter),
    Category.countDocuments({ ...dateSpecificFilter, status: 'ACTIVE' }),
    Product.countDocuments(dateSpecificFilter),
    Product.countDocuments({ ...dateSpecificFilter, status: 'ACTIVE' }),
    SubscriptionService.getTenantSubscription(tenantId),
    Order.aggregate([
      { $match: { ...dateSpecificFilterAgg, status: { $nin: ['cancelled', 'returned'] } } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" }, validOrders: { $sum: 1 } } }
    ]),
    Order.aggregate([
      { $match: { ...dateSpecificFilterAgg, status: { $nin: ['pending', 'cancelled', 'returned'] } } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" }, confirmedOrders: { $sum: 1 } } }
    ]),
    Order.aggregate([
      { $match: { tenantId: tenantObjectId, status: { $nin: ['cancelled', 'returned'] }, createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } }
    ]),
    Order.aggregate([
      { $match: { tenantId: tenantObjectId, status: { $nin: ['cancelled', 'returned'] }, createdAt: { $gte: startOfYear } } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } }
    ]),
    Order.aggregate([
      { $match: dateSpecificFilterAgg },
      { $group: { _id: "$status", count: { $sum: 1 }, amount: { $sum: "$totalPrice" } } }
    ])
  ]);

  const configuredCouriers = courierConfigs.filter(c => c.provider).map(c => c.provider);
  
  const pipeline: Record<string, number> = {
    pending: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    returned: 0
  };
  const pipelineAmounts: Record<string, number> = {
    pending: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    returned: 0
  };
  pipelineData.forEach(p => {
    if (pipeline[p._id] !== undefined) {
      pipeline[p._id] = p.count;
      pipelineAmounts[p._id] = p.amount || 0;
    }
  });

  return {
    totalOrders,
    fraudChecks,
    courierStatus: configuredCouriers.length > 0 ? `Configured (${configuredCouriers.length})` : 'Not Configured',
    configuredCouriers,
    totalCategories,
    activeCategories,
    totalProducts,
    activeProducts,
    subscription,
    advancedAnalytics: {
      filteredRevenue: revenueData[0]?.totalRevenue || 0,
      filteredDeliveredOrders: revenueData[0]?.validOrders || 0,
      confirmedRevenue: confirmedRevenueData[0]?.totalRevenue || 0,
      confirmedOrders: confirmedRevenueData[0]?.confirmedOrders || 0,
      pendingAmount: pipelineAmounts.pending || 0,
      cancelledAmount: pipelineAmounts.cancelled || 0,
      returnedAmount: pipelineAmounts.returned || 0,
      thisMonthRevenue: thisMonthRevenue[0]?.totalRevenue || 0,
      thisYearRevenue: thisYearRevenue[0]?.totalRevenue || 0,
      pipeline,
      pipelineAmounts
    }
  };
};

const deleteTenant = async (id: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const tenant = await Tenant.findById(id).session(session);
    if (!tenant) {
      throw new CustomError(404, 'Tenant not found');
    }
    
    // Find products, categories, and admin user before deleting to gather image public IDs
    const [adminUser, products, categories] = await Promise.all([
      User.findOne({ tenantId: id }, null, { session }),
      Product.find({ tenantId: id }, 'images', { session }),
      Category.find({ tenantId: id }, 'image', { session })
    ]);

    const imagesToDelete: any[] = [];

    if (adminUser?.avatar && (adminUser.avatar.public_id || adminUser.avatar.secure_url)) {
      imagesToDelete.push(adminUser.avatar);
    }

    if (tenant.logo && typeof tenant.logo === 'string') {
      imagesToDelete.push(tenant.logo);
    }

    products.forEach((product) => {
      product.images?.forEach((img) => {
        if (img?.public_id || img?.secure_url) imagesToDelete.push(img);
      });
    });

    categories.forEach((cat: any) => {
      if (cat.image?.public_id || cat.image?.secure_url) imagesToDelete.push(cat.image);
    });

    // Identify tenant user IDs prior to deletion so we can send instant real-time socket events
    const existingTenantUsers = await User.find({ tenantId: id }).select('_id').lean();
    const deletedUserIds = existingTenantUsers.map((u: any) => u._id.toString());
    if (tenant.ownerId) {
      deletedUserIds.push(tenant.ownerId.toString());
    }

    // Sequential ACID cascading deletes on the active session (prevents MongoDB transaction write conflicts)
    await Tenant.findByIdAndDelete(id, { session });
    await User.deleteMany({ tenantId: id }, { session });
    await Product.deleteMany({ tenantId: id }, { session });
    await Category.deleteMany({ tenantId: id }, { session });
    await Order.deleteMany({ tenantId: id }, { session });
    await Subscription.deleteMany({ tenantId: id }, { session });
    await FraudCheck.deleteMany({ tenantId: id }, { session });
    await Courier.deleteMany({ tenantId: id }, { session });
    await Referral.deleteMany({ referrerTenantId: id }, { session });
    await ReferralUsage.deleteMany({ $or: [{ referrerTenantId: id }, { referredTenantId: id }] }, { session });
    await ReferralReward.deleteMany({ tenantId: id }, { session });
    await ReferralWithdrawal.deleteMany({ tenantId: id }, { session });

    await session.commitTransaction();
    session.endSession();

    // Perform provider-aware media deletions reliably
    if (imagesToDelete.length > 0) {
      MediaService.deleteImages(imagesToDelete, {
        tenantId: id,
        allowAnyTenant: true,
        reason: 'tenant_delete',
      }).catch((err) =>
        console.error('Background media cleanup error on deleteTenant:', err)
      );
    }

    await notifyTenantUpdate(id, deletedUserIds);
    return tenant;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const purgeStoreFaviconCache = async (store?: {
  slug?: string;
  domain?: string;
  customDomain?: string;
}): Promise<void> => {
  if (!store || !config.cloudflare.zoneId || !config.cloudflare.apiToken) return;

  try {
    const baseDomain = (process.env.BASE_DOMAIN || 'masheco.com')
      .replace(/^https?:\/\//i, '')
      .replace(/\/+$/, '');
    const hosts = new Set<string>();

    const addHost = (raw?: string) => {
      if (!raw || typeof raw !== 'string') return;
      const clean = (
        raw
          .trim()
          .replace(/^https?:\/\//i, '')
          .split('/')[0] || ''
      ).toLowerCase();
      if (!clean || clean.includes('localhost') || clean.startsWith('127.0.0.1')) return;
      hosts.add(clean);
    };

    if (store.customDomain) {
      addHost(store.customDomain);
      const cleanCustom = (
        store.customDomain.trim().replace(/^https?:\/\//i, '').split('/')[0] || ''
      ).toLowerCase();
      if (cleanCustom && !cleanCustom.startsWith('www.') && !cleanCustom.includes('localhost')) {
        addHost(`www.${cleanCustom}`);
      }
    }
    if (store.domain) addHost(store.domain);
    if (store.slug && baseDomain && !baseDomain.includes('localhost')) {
      addHost(`${store.slug}.${baseDomain}`);
    }

    const files = Array.from(hosts).map((h) => `https://${h}/favicon.ico`);
    if (files.length === 0) return;

    await axios.post(
      `https://api.cloudflare.com/client/v4/zones/${config.cloudflare.zoneId}/purge_cache`,
      { files },
      {
        headers: {
          Authorization: `Bearer ${config.cloudflare.apiToken}`,
          'Content-Type': 'application/json',
        },
        timeout: 8000,
      }
    );
  } catch (err: any) {
    console.warn('[Cloudflare] Favicon purge skipped/failed:', err?.response?.data || err?.message);
  }
};

const toggleDeviceBan = async (
  tenantId: string,
  deviceKey: string,
  ban: boolean,
  reason?: string
) => {
  const tenant = await Tenant.findById(tenantId).select('ownerId').lean();
  if (!tenant) {
    throw new CustomError(404, 'Tenant not found');
  }

  const ownerUser = tenant.ownerId
    ? await User.findById(tenant.ownerId)
    : await User.findOne({ tenantId, role: 'tenant_admin' });

  if (!ownerUser) {
    throw new CustomError(404, 'Store owner user not found');
  }

  const devices = Array.isArray(ownerUser.loginDevices) ? ownerUser.loginDevices : [];
  const target = devices.find((d: any) => d.deviceKey === deviceKey);
  if (!target) {
    throw new CustomError(404, 'Device record not found for this user');
  }

  target.isBanned = Boolean(ban);
  if (ban) {
    target.bannedAt = new Date();
    target.bannedReason = reason || 'Banned by platform administrator';
  } else {
    delete target.bannedAt;
    delete target.bannedReason;
  }

  if (ban) {
    ownerUser.refreshTokens = [];
  }

  await ownerUser.save();

  if (ban) {
    await notifyTenantUpdate(tenantId, [ownerUser._id.toString()]);
  }

  return ownerUser.loginDevices;
};

export const TenantService = {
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
  purgeStoreFaviconCache,
  toggleDeviceBan
};
