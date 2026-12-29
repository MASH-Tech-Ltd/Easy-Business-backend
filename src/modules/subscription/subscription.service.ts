import { ISubscription } from './subscription.interface';
import { Subscription } from './subscription.model';
import { Addon } from '../addon/addon.model';
import { Package } from '../package/package.model';
import { Tenant } from '../tenant/tenant.model';
import CustomError from '../../helpers/CustomError';
import { paginationHelper } from '../../helpers/paginationHelper';
import { notificationService } from '../notification/notification.service';
import { User } from '../auth/auth.model';
import { PlatformPaymentSubmission } from '../billing/billing.model';
import { ReferralService } from '../referral/referral.service';
import { AffiliateCommissionService } from '../affiliate/services/commission.service';
import { PlatformCapiService, PlatformTrackingUserContext } from '../analytics/platformCapi.service';
import { ResourceAddonPurchase } from '../resource/resource.model';
import { CacheService } from '../../services/cache/cache.service';
import { CacheKeys } from '../../services/cache/cache.keys';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';

let freeCreditAddonsCache: { map: Map<string, any>; expiresAt: number } | null = null;
const getFreeCreditAddonsMap = async (): Promise<Map<string, any>> => {
  const now = Date.now();
  if (freeCreditAddonsCache && freeCreditAddonsCache.expiresAt > now) {
    return freeCreditAddonsCache.map;
  }
  const docs = await Addon.find({
    slug: { $in: FREE_CREDIT_ADDON_SLUGS },
    isActive: true,
  }).lean();
  const map = new Map<string, any>();
  for (const doc of docs) {
    if (doc?.slug) map.set(doc.slug, doc);
  }
  freeCreditAddonsCache = { map, expiresAt: now + 5 * 60 * 1000 };
  return map;
};

const notifySubscriptionUpdate = async (
  tenantId?: string,
  preloaded?: { ownerId?: any; superAdminIds?: string[] }
) => {
  void CacheInvalidation.invalidateAdminAddonRequests();
  void CacheInvalidation.invalidateAdminTenants();
  if (tenantId) {
    await syncSubscriptionCacheNow(tenantId, { emitSocket: false });
  }
  try {
    const io = require('../../socket').getIO();
    const superAdminIds =
      preloaded?.superAdminIds ??
      (await User.find({ role: 'super_admin' }).select('_id').lean()).map((a: any) => String(a._id));
    for (const adminId of superAdminIds) {
      io.to('user_' + adminId).emit('refresh_subscriptions');
    }
    if (tenantId) {
      let ownerId = preloaded?.ownerId;
      if (ownerId === undefined) {
        const tenant = await Tenant.findById(tenantId).select('ownerId').lean();
        ownerId = tenant?.ownerId;
      }
      if (ownerId) {
        io.to('user_' + ownerId.toString()).emit('refresh_subscriptions');
      }
    }
  } catch (error) {}
};

// Free credits granted automatically with eligible paid subscriptions
export const FREE_CREDIT_ADDON_SLUGS = ['abandoned_checkout', 'courier_automation'];

/**
 * Maps verified database packages to their exact monthly free credit allowance.
 * Free Trial: 0 free uses/month
 * Basic (৳299/mo | ৳2990/yr): 5 free uses/month for Courier & Abandoned Cart
 * Standard (৳499/mo | ৳4990/yr): 10 free uses/month for Courier & Abandoned Cart
 * Premium (৳799/mo | ৳7990/yr): 15 free uses/month for Courier & Abandoned Cart
 */
export const getPackageAddonAllowances = (
  pkg: any
): { courier_automation: number; abandoned_checkout: number } => {
  if (!pkg) return { courier_automation: 0, abandoned_checkout: 0 };

  if (
    typeof pkg.freeCourierLimit === 'number' &&
    typeof pkg.freeAbandonedLimit === 'number' &&
    (pkg.freeCourierLimit > 0 || pkg.freeAbandonedLimit > 0)
  ) {
    return {
      courier_automation: pkg.freeCourierLimit,
      abandoned_checkout: pkg.freeAbandonedLimit,
    };
  }


  // Dynamic formula: derive monthly price, then apply price/10 and price/10*2
  const rawPrice = Number(pkg.price) || 0;
  const billingCycle = (pkg.billingCycle || '').toLowerCase();
  // For yearly packages use monthly equivalent; for monthly use price directly
  const monthlyPrice = billingCycle === 'yearly' ? rawPrice / 12 : rawPrice;

  const courierLimit = Math.floor(monthlyPrice / 10);
  const abandonedLimit = Math.floor((monthlyPrice / 10) * 2);

  return { courier_automation: courierLimit, abandoned_checkout: abandonedLimit };
};

/**
 * Synchronizes and allocates monthly free credits for Courier Automation and Abandoned Checkout.
 * Annual subscribers receive only 1 month's allowance at a time (based on monthly_price/10),
 * never all 12 months upfront.
 * Free Trial subscriptions receive a fixed one-time allocation: 10 courier + 30 abandoned.
 * Unused free credits expire at each monthly entitlement period boundary without rolling over.
 */
export const syncSubscriptionAddonCredits = async (subscription: any): Promise<boolean> => {
  if (!subscription || subscription.status !== 'active') {
    return false;
  }

  // Free trial subscriptions receive a fixed one-time allocation only
  if (subscription.isTrial) {
    return grantFreeTrialAddonCredits(subscription);
  }

  const now = new Date();
  if (subscription.endDate && now > new Date(subscription.endDate)) {
    return false; // Expired subscriptions do not receive new credits
  }

  // Populate packageId if necessary
  let pkg = subscription.packageId;
  if (!pkg || !pkg.name || typeof pkg.price !== 'number') {
    pkg = await Package.findById(subscription.packageId);
  }
  if (!pkg) return false;

  const allowances = getPackageAddonAllowances(pkg);
  let modified = false;
  subscription.purchasedAddons = subscription.purchasedAddons || [];

  const subStart = subscription.startDate ? new Date(subscription.startDate) : now;
  const addonMap = await getFreeCreditAddonsMap();

  for (const slug of FREE_CREDIT_ADDON_SLUGS) {
    const monthlyAllowance = allowances[slug as keyof typeof allowances] || 0;
    if (monthlyAllowance <= 0) continue;

    const addonDoc = addonMap.get(slug);
    if (!addonDoc) continue;

    let existing = subscription.purchasedAddons.find(
      (pa: any) => (pa.addonId?._id || pa.addonId)?.toString() === addonDoc._id.toString()
    );

    if (!existing) {
      // First time allocation: allocate exactly 1 month's quota
      const nextReset = new Date(subStart);
      nextReset.setMonth(nextReset.getMonth() + 1);

      subscription.purchasedAddons.push({
        addonId: addonDoc._id,
        limit: monthlyAllowance,
        used: 0,
        freeLimit: monthlyAllowance,
        freeUsed: 0,
        paidLimit: 0,
        paidUsed: 0,
        lastResetDate: subStart,
        nextResetDate: nextReset > new Date(subscription.endDate) ? new Date(subscription.endDate) : nextReset,
        isActive: true,
        status: 'active',
        requestedAt: new Date(),
      });
      modified = true;
    } else {
      // If addon exists, ensure freeLimit fields are initialized
      if (typeof existing.freeLimit !== 'number') {
        existing.freeLimit = monthlyAllowance;
        existing.freeUsed = Math.min(existing.used || 0, monthlyAllowance);
        existing.paidLimit = Math.max(0, (existing.limit || 0) - monthlyAllowance);
        existing.paidUsed = Math.max(0, (existing.used || 0) - (existing.freeUsed || 0));
        existing.lastResetDate = subStart;
        const initialReset = new Date(subStart);
        initialReset.setMonth(initialReset.getMonth() + 1);
        existing.nextResetDate = initialReset;
        existing.isActive = true;
        existing.status = 'active';
        modified = true;
      }

      // Check for monthly rollover: has the current monthly period expired?
      const nextReset = existing.nextResetDate ? new Date(existing.nextResetDate) : null;
      if (nextReset && now >= nextReset) {
        // Roll over: expired unused free credits do NOT carry over
        existing.freeLimit = monthlyAllowance;
        existing.freeUsed = 0;
        existing.lastResetDate = new Date(nextReset);

        // Advance nextResetDate by 1 month until it lies in the future
        const newNextReset = new Date(nextReset);
        while (newNextReset <= now) {
          newNextReset.setMonth(newNextReset.getMonth() + 1);
        }

        if (subscription.endDate && newNextReset > new Date(subscription.endDate)) {
          existing.nextResetDate = new Date(subscription.endDate);
        } else {
          existing.nextResetDate = newNextReset;
        }

        // Total available limit = current month's freeLimit + remaining paid credits
        const remainingPaid = Math.max(0, (existing.paidLimit || 0) - (existing.paidUsed || 0));
        existing.limit = existing.freeLimit + remainingPaid;
        existing.used = existing.freeUsed;
        existing.isActive = true;
        existing.status = 'active';
        modified = true;
      }
    }
  }

  if (modified) {
    subscription.markModified('purchasedAddons');
    await subscription.save();
  }
  return modified;
};

// Fixed free-tier credits for Free Trial subscriptions (one-time, no monthly reset)
export const FREE_TRIAL_COURIER_LIMIT = 10;
export const FREE_TRIAL_ABANDONED_LIMIT = 30;

/**
 * Grants fixed one-time free credits to a free trial subscription.
 * 10 courier automation + 30 abandoned checkout — allocated at signup, no monthly reset.
 */
const grantFreeTrialAddonCredits = async (subscription: any): Promise<boolean> => {
  if (!subscription || !subscription.isTrial) return false;
  const now = new Date();
  if (subscription.endDate && now > new Date(subscription.endDate)) return false;

  const trialAllowances: Record<string, number> = {
    courier_automation: FREE_TRIAL_COURIER_LIMIT,
    abandoned_checkout: FREE_TRIAL_ABANDONED_LIMIT,
  };

  let modified = false;
  subscription.purchasedAddons = subscription.purchasedAddons || [];
  const addonMap = await getFreeCreditAddonsMap();

  for (const slug of FREE_CREDIT_ADDON_SLUGS) {
    const allowance = trialAllowances[slug] || 0;
    if (allowance <= 0) continue;

    const addonDoc = addonMap.get(slug);
    if (!addonDoc) continue;

    const existing = subscription.purchasedAddons.find(
      (pa: any) => (pa.addonId?._id || pa.addonId)?.toString() === addonDoc._id.toString()
    );
    if (existing) continue; // already allocated, skip

    subscription.purchasedAddons.push({
      addonId: addonDoc._id,
      limit: allowance,
      used: 0,
      freeLimit: allowance,
      freeUsed: 0,
      paidLimit: 0,
      paidUsed: 0,
      lastResetDate: subscription.startDate ? new Date(subscription.startDate) : now,
      nextResetDate: subscription.endDate ? new Date(subscription.endDate) : null,
      isActive: true,
      status: 'active',
      requestedAt: now,
    });
    modified = true;
  }

  if (modified) {
    await subscription.save();
  }
  return modified;
};

const grantBonusAddons = async (subscription: any): Promise<void> => {
  if (!subscription || subscription.isTrial) return;
  try {
    await syncSubscriptionAddonCredits(subscription);
    subscription.bonusAddonsGranted = true;
    await subscription.save();
  } catch (err) {
    console.error('Failed to grant bonus addons:', err);
  }
};

const assignPackage = async (payload: { tenantId: string, packageId: string }): Promise<ISubscription> => {
  const selectedPackage = await Package.findById(payload.packageId);
  if (!selectedPackage) {
    throw new CustomError(404, 'Package not found');
  }

  // Find the currently active subscription that ends in the future
  const lastActiveSub = await Subscription.findOne(
    { tenantId: payload.tenantId, status: 'active', endDate: { $gt: new Date() } },
    null,
    { sort: { endDate: -1 } }
  );

  let startDate = new Date();
  if (lastActiveSub && !lastActiveSub.isTrial && lastActiveSub.endDate) {
    // Seamless extension: start exactly at current active sub's endDate (0 gap)
    startDate = new Date(lastActiveSub.endDate);
  } else {
    // If no active sub, or last was free trial, or last was cancelled/expired:
    startDate = new Date();
    if (lastActiveSub && lastActiveSub.isTrial) {
      lastActiveSub.status = 'expired';
      await lastActiveSub.save();
    }
  }

  const endDate = new Date(startDate);

  if (selectedPackage.billingCycle === 'yearly') {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  // We preserve the existing active subscriptions so they can run their course.

  // Extract inherited addons from last active sub to carry them over
  const inheritedAddons = (lastActiveSub as any)?.purchasedAddons?.map((addon: any) => ({
    addonId: addon.addonId,
    limit: addon.limit,
    used: addon.used,
    isActive: addon.isActive,
    ...(addon.status !== undefined ? { status: addon.status } : {}),
  })) || [];

  const subscription = await Subscription.create({
    tenantId: payload.tenantId,
    packageId: payload.packageId,
    startDate,
    endDate,
    status: 'active',
    purchasedAddons: inheritedAddons,
  });

  // Every paid subscription gets free addon credits (formula: price/10 courier, price/10*2 abandoned)
  await grantBonusAddons(subscription);

  // When assigning a paid package directly, mark any first-time referral discount as used
  await Tenant.findByIdAndUpdate(payload.tenantId, {
    $set: { 'referralDiscount.used': true },
  });

  // Unlock referral points for the referrer if this is their first paid package
  try {
    const populatedSub = await Subscription.findById(subscription._id).populate('packageId');
    await ReferralService.unlockReferralPointsForSubscription(payload.tenantId.toString(), populatedSub || subscription);
    await AffiliateCommissionService.processQualifyingPayment({
      tenantId: payload.tenantId,
      subscription: populatedSub || subscription,
    });
  } catch (err) {
    console.error('Failed to unlock referral points upon direct package assignment:', err);
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());

  const numericAssignedPrice = Number(selectedPackage.price || 0);
  if (numericAssignedPrice > 0) {
    PlatformCapiService.trackVerifiedSubscriptionPurchase({
      subscriptionId: subscription._id.toString(),
      endDate: subscription.endDate,
      tenantId: payload.tenantId.toString(),
      packageName: selectedPackage.name,
      packageId: selectedPackage._id.toString(),
      paidAmount: numericAssignedPrice,
    }).catch(() => undefined);
  }

  return subscription;
};

const getTenantSubscription = async (tenantId: string): Promise<ISubscription | null> => {
  const cacheKey = CacheKeys.storeMySubscription(tenantId);
  const { value } = await CacheService.getOrSet<ISubscription | null>(
    cacheKey,
    async () => {
      return await fetchTenantSubscriptionUncached(tenantId);
    },
    {
      group: 'merchant_dashboard',
      ttlSeconds: 300,
      shouldCache: (val) => val !== undefined,
    }
  );
  return value;
};

/**
 * Write-through Redis sync for a tenant's subscription & add-ons.
 * Updates `store:<tenantId>:my-subscription` in Redis with fresh DB data and
 * optionally notifies the merchant's socket room to refresh UI in real time.
 */
export const syncSubscriptionCacheNow = async (
  tenantId?: string | null,
  options: { emitSocket?: boolean } = {}
): Promise<void> => {
  const tid = tenantId ? String(tenantId).trim() : '';
  if (!tid) return;

  try {
    const freshSub = await fetchTenantSubscriptionUncached(tid);
    const mySubKey = CacheKeys.storeMySubscription(tid);

    if (freshSub) {
      await CacheService.set(mySubKey, freshSub, {
        group: 'merchant_dashboard',
        ttlSeconds: 300,
      });
    } else {
      await CacheService.del(mySubKey);
    }

    await CacheService.delMany([
      CacheKeys.storeMyExpiredSubscription(tid),
      CacheKeys.storeSubscription(tid),
      CacheKeys.storeStatus(tid),
    ]);

    if (options.emitSocket) {
      try {
        const io = require('../../socket').getIO();
        const tenant = await Tenant.findById(tid).select('ownerId').lean();
        if (tenant?.ownerId) {
          io.to('user_' + tenant.ownerId.toString()).emit('refresh_subscriptions');
        }
      } catch {
        // Non-blocking socket emit
      }
    }
  } catch {
    // Non-blocking cache sync
  }
};

export const syncSubscriptionCache = (
  tenantId?: string | null,
  options: { emitSocket?: boolean } = {}
): void => {
  const tid = tenantId ? String(tenantId).trim() : '';
  if (!tid) return;
  setImmediate(() => {
    void syncSubscriptionCacheNow(tid, options);
  });
};

const fetchTenantSubscriptionUncached = async (tenantId: string): Promise<ISubscription | null> => {
  const now = new Date();
  const nowTime = now.getTime();

  // Single lean query for all active/pending subscriptions of this tenant
  const subs: any[] = await Subscription.find({ tenantId, status: { $in: ['active', 'pending'] } })
    .populate('packageId')
    .populate('purchasedAddons.addonId')
    .sort({ startDate: 1 })
    .lean();

  let validSub: any = null;
  let futureSub: any = null;
  let maxFutureEndDate: any = null;
  const expiredSubIds: any[] = [];
  const activatedSubIds: any[] = [];

  for (const sub of subs) {
    const start = new Date(sub.startDate).getTime();
    const end = new Date(sub.endDate).getTime();

    if (end < nowTime) {
      if (sub.status === 'active') {
        sub.status = 'expired';
        expiredSubIds.push(sub._id);
      }
    } else if (start <= nowTime && end >= nowTime) {
      if (sub.status === 'pending') {
        sub.status = 'active';
        activatedSubIds.push(sub._id);
      }
      if (!validSub) {
        validSub = sub;
      }
    } else if (start > nowTime && (sub.status === 'active' || sub.status === 'pending')) {
      if (!futureSub) {
        futureSub = sub;
      }
      if (!maxFutureEndDate || end > new Date(maxFutureEndDate).getTime()) {
        maxFutureEndDate = sub.endDate;
      }
    }
  }

  // Persist rare lazy status transitions without re-hydrating all docs
  if (expiredSubIds.length > 0 || activatedSubIds.length > 0) {
    await Promise.all([
      expiredSubIds.length > 0
        ? Subscription.updateMany({ _id: { $in: expiredSubIds } }, { $set: { status: 'expired' } })
        : Promise.resolve(),
      activatedSubIds.length > 0
        ? Subscription.updateMany({ _id: { $in: activatedSubIds } }, { $set: { status: 'active' } })
        : Promise.resolve(),
    ]);
    void CacheInvalidation.invalidateSubscription(String(tenantId));
  }

  // Fallback to most recent remaining active/pending sub from the already-loaded list
  const remainingActiveOrPending = subs
    .filter((s) => s.status === 'active' || s.status === 'pending')
    .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());

  let targetSub: any = validSub || futureSub || remainingActiveOrPending[0] || null;

  if (!targetSub) {
    return null;
  }

  // Fast-path check: only hydrate Mongoose doc if addon credits actually need initialization or monthly rollover
  if (targetSub.status === 'active') {
    const addonMap = await getFreeCreditAddonsMap();
    const existingAddons: any[] = Array.isArray(targetSub.purchasedAddons) ? targetSub.purchasedAddons : [];
    let needsCreditSync = false;

    if (targetSub.isTrial) {
      for (const slug of FREE_CREDIT_ADDON_SLUGS) {
        const addonDoc = addonMap.get(slug);
        if (!addonDoc) continue;
        const found = existingAddons.some(
          (pa: any) => String(pa.addonId?._id || pa.addonId) === String(addonDoc._id)
        );
        if (!found) {
          needsCreditSync = true;
          break;
        }
      }
    } else {
      const allowances = getPackageAddonAllowances(targetSub.packageId);
      for (const slug of FREE_CREDIT_ADDON_SLUGS) {
        const monthlyAllowance = allowances[slug as keyof typeof allowances] || 0;
        if (monthlyAllowance <= 0) continue;
        const addonDoc = addonMap.get(slug);
        if (!addonDoc) continue;
        const existing = existingAddons.find(
          (pa: any) => String(pa.addonId?._id || pa.addonId) === String(addonDoc._id)
        );
        if (
          !existing ||
          typeof existing.freeLimit !== 'number' ||
          (existing.nextResetDate && nowTime >= new Date(existing.nextResetDate).getTime())
        ) {
          needsCreditSync = true;
          break;
        }
      }
    }

    if (needsCreditSync) {
      try {
        const hydrated = await Subscription.findById(targetSub._id)
          .populate('packageId')
          .populate('purchasedAddons.addonId');
        if (hydrated) {
          const modified = await syncSubscriptionAddonCredits(hydrated);
          if (modified) {
            await hydrated.populate('purchasedAddons.addonId');
          }
          targetSub = hydrated.toObject();
        }
      } catch (err) {
        console.error('Failed to sync addon credits in getTenantSubscription:', err);
      }
    }
  }

  const sanitizeSub = (sub: any) => {
    if (!sub) return sub;
    const copy = { ...sub };
    const pkgPrice = (copy.packageId as any)?.price || 0;
    if (copy.discountApplied) {
      const val = Number(copy.discountApplied.discountValue || 0);
      const amt = Number(copy.discountApplied.discountAmount || 0);
      if (val <= 0 && amt <= 0) {
        copy.discountApplied = null;
      }
    }
    if ((copy.paidAmount === null || copy.paidAmount === undefined || (copy.paidAmount === 0 && pkgPrice > 0 && !copy.isTrial && !copy.discountApplied)) && pkgPrice > 0) {
      copy.paidAmount = copy.originalPrice || pkgPrice;
    }
    if (copy.originalPrice === null || copy.originalPrice === undefined) {
      copy.originalPrice = pkgPrice;
    }
    return copy;
  };

  if (targetSub.paidAmount === undefined || targetSub.paidAmount === null) {
    const pkgPrice = (targetSub.packageId as any)?.price || 0;
    targetSub.paidAmount = pkgPrice;
    targetSub.originalPrice = pkgPrice;
    void Subscription.updateOne(
      { _id: targetSub._id },
      { $set: { paidAmount: pkgPrice, originalPrice: pkgPrice } }
    ).catch(() => undefined);
  }

  const cleanTarget: any = sanitizeSub(targetSub);

  const queuedSub = (validSub && futureSub && futureSub._id.toString() !== validSub._id.toString())
    ? sanitizeSub(futureSub)
    : null;

  // Merge any active add-ons sitting on a queued active renewal subscription into the current view
  // so newly approved add-ons are never hidden when a tenant has both a current and queued subscription.
  if (validSub && queuedSub && queuedSub.status === 'active' && Array.isArray(queuedSub.purchasedAddons)) {
    const currentAddons: any[] = Array.isArray(cleanTarget.purchasedAddons) ? [...cleanTarget.purchasedAddons] : [];
    const currentAddonIds = new Set(
      currentAddons.map((pa: any) => String(pa?.addonId?._id || pa?.addonId || ''))
    );
    for (const qpa of queuedSub.purchasedAddons) {
      const qid = String(qpa?.addonId?._id || qpa?.addonId || '');
      if (qid && qpa.status === 'active' && qpa.isActive === true && !currentAddonIds.has(qid)) {
        currentAddons.push(qpa);
        currentAddonIds.add(qid);
      }
    }
    cleanTarget.purchasedAddons = currentAddons;
  }

  if (!validSub && futureSub) {
    cleanTarget.isUpcomingOnly = true;
    cleanTarget.status = 'upcoming';
    cleanTarget.daysUntilStart = Math.max(1, Math.ceil((new Date(futureSub.startDate).getTime() - nowTime) / (1000 * 60 * 60 * 24)));
    cleanTarget.upcomingStartDate = futureSub.startDate;
    cleanTarget.upcomingEndDate = futureSub.endDate;
    cleanTarget.isRenewed = false;
  } else if (queuedSub) {
    cleanTarget.isUpcomingOnly = false;
    cleanTarget.isRenewed = true;
    cleanTarget.renewalEndDate = queuedSub.endDate;
    cleanTarget.extendedEndDate = maxFutureEndDate || queuedSub.endDate;
    cleanTarget.renewalStatus = queuedSub.status;
    cleanTarget.queuedSubscription = queuedSub;
  } else {
    cleanTarget.isUpcomingOnly = false;
    cleanTarget.isRenewed = false;
    cleanTarget.extendedEndDate = cleanTarget.endDate;
  }

  // Derive pending subscription directly from already-loaded `subs` (eliminates extra DB query)
  const pendingSub = subs.find((s) => s.status === 'pending') || null;
  if (pendingSub && (!validSub || pendingSub._id.toString() !== validSub._id.toString())) {
    cleanTarget.hasPendingRequest = true;
    cleanTarget.pendingSubscription = sanitizeSub(pendingSub);
  } else {
    cleanTarget.hasPendingRequest = false;
  }

  return cleanTarget;
};

const requestPackage = async (
  tenantId: string,
  packageId: string,
  activationType: 'immediate' | 'queue' = 'immediate',
  trackingContext?: Partial<PlatformTrackingUserContext> & { eventSourceUrl?: string }
): Promise<any> => {
  // Run all 4 read validations in parallel in a single MongoDB round-trip
  const [selectedPackage, existingPending, tenant, priorPaidSub] = await Promise.all([
    Package.findById(packageId).lean(),
    Subscription.findOne({ tenantId, status: 'pending' }).select('_id').lean(),
    Tenant.findById(tenantId)
      .select('name domain slug customDomain ownerId contactEmail contactPhone referralDiscount')
      .lean(),
    Subscription.findOne({
      tenantId,
      status: { $in: ['active', 'expired', 'cancelled'] },
      isTrial: { $ne: true },
    })
      .select('_id')
      .lean(),
  ]);

  if (!selectedPackage) {
    throw new CustomError(404, 'Package not found');
  }

  if (existingPending) {
    throw new CustomError(400, 'You already have a pending subscription request');
  }

  let paidAmount = selectedPackage.price;
  const originalPrice = selectedPackage.price;
  let discountApplied: any = undefined;
  const hasPriorPaidSub = Boolean(priorPaidSub);

  // Referral discount only applies for the very first subscription when never used before
  if (!hasPriorPaidSub && tenant?.referralDiscount && !tenant.referralDiscount.used && tenant.referralDiscount.discountValue) {
    const rd = tenant.referralDiscount;
    const discountAmount =
      rd.discountType === 'percentage'
        ? Math.round((selectedPackage.price * rd.discountValue) / 100)
        : rd.discountValue;
    paidAmount = Math.max(0, selectedPackage.price - discountAmount);
    discountApplied = {
      discountType: rd.discountType,
      discountValue: rd.discountValue,
      discountAmount,
      reason: 'Referral Discount',
    };
  }

  const subscription = await Subscription.create({
    tenantId,
    packageId,
    startDate: new Date(),
    endDate: new Date(),
    status: 'pending',
    activationType: activationType === 'queue' ? 'queue' : 'immediate',
    originalPrice,
    paidAmount,
    discountApplied,
  });

  const tidStr = String(tenantId);
  void CacheService.delMany([
    CacheKeys.storeMySubscription(tidStr),
    CacheKeys.storeSubscription(tidStr),
    CacheKeys.storeStatus(tidStr),
  ]);

  // Track InitiateCheckout via Meta CAPI and return exact matching eventId to client
  const minuteBucket = Math.floor(Date.now() / 60000);
  const initiateCheckoutEventId = `ic_${subscription._id.toString()}_${selectedPackage._id.toString()}_${minuteBucket}`;
  const checkoutCustomData = {
    content_name: selectedPackage.name,
    content_ids: [selectedPackage._id.toString()],
    content_type: 'product',
    value: Number(paidAmount || 0),
    currency: 'BDT',
    num_items: 1,
  };

  // Dispatch in-app notifications, socket sync, and Meta CAPI asynchronously off the critical path
  setImmediate(async () => {
    try {
      const [superAdmins, owner] = await Promise.all([
        User.find({ role: 'super_admin' }).select('_id').lean(),
        tenant?.ownerId
          ? User.findById(tenant.ownerId).select('email phone name').lean()
          : Promise.resolve(null),
      ]);

      const superAdminIds = superAdmins.map((a: any) => String(a._id));

      if (tenant) {
        const notifTasks: Promise<any>[] = [];
        if (tenant.ownerId) {
          notifTasks.push(
            notificationService.createNotification(
              tenant.ownerId,
              'SUBSCRIPTION_PENDING',
              'Subscription Request Pending',
              `Your request for ${selectedPackage.name} has been received and is pending approval.`,
              subscription._id,
              tenantId
            )
          );
        }
        for (const admin of superAdmins) {
          notifTasks.push(
            notificationService.createNotification(
              admin._id,
              'SUBSCRIPTION_REQUESTED',
              'New Subscription Request',
              `Tenant ${tenant.name || tenant.domain || 'unknown'} has requested a subscription to ${selectedPackage.name}.`,
              subscription._id,
              tenantId
            )
          );
        }
        await Promise.allSettled(notifTasks);
      }

      await notifySubscriptionUpdate(tidStr, {
        ownerId: tenant?.ownerId ?? null,
        superAdminIds,
      });

      const ownerEmail = tenant?.contactEmail || owner?.email;
      const ownerPhone = tenant?.contactPhone || (owner as any)?.phone;
      const ownerName = tenant?.name || owner?.name;

      PlatformCapiService.trackPlatformEvent({
        eventName: 'InitiateCheckout',
        eventId: initiateCheckoutEventId,
        eventSourceUrl: trackingContext?.eventSourceUrl || '',
        user: {
          email: ownerEmail,
          phone: ownerPhone,
          name: ownerName,
          externalId: tidStr,
          country: 'bd',
          clientIpAddress: trackingContext?.clientIpAddress,
          clientUserAgent: trackingContext?.clientUserAgent,
          fbp: trackingContext?.fbp,
          fbc: trackingContext?.fbc,
        },
        customData: checkoutCustomData,
      }).catch(() => undefined);
    } catch (bgErr) {
      console.error('[requestPackage] Background notification/tracking error:', bgErr);
    }
  });

  const subObj = subscription.toObject ? subscription.toObject() : { ...subscription };
  return {
    ...subObj,
    trackingEvent: {
      eventName: 'InitiateCheckout',
      eventId: initiateCheckoutEventId,
      customData: checkoutCustomData,
    },
  };
};

const approveSubscription = async (subscriptionId: string): Promise<ISubscription> => {
  const subscription = await Subscription.findById(subscriptionId).populate('packageId');
  if (!subscription) {
    throw new CustomError(404, 'Subscription request not found');
  }
  if (subscription.status !== 'pending') {
    throw new CustomError(400, 'Only pending subscriptions can be approved');
  }

  const selectedPackage = subscription.packageId as any;

  // Find currently active subscription to queue after
  const lastActiveSub = await Subscription.findOne(
    { 
      tenantId: subscription.tenantId, 
      status: 'active',
      endDate: { $gt: new Date() },
      _id: { $ne: subscription._id }
    },
    null,
    { sort: { endDate: -1 } }
  );

  // Check if this approval is for the SAME package or a DIFFERENT package
  const lastPackageIdStr = (lastActiveSub?.packageId as any)?._id?.toString() || lastActiveSub?.packageId?.toString() || '';
  const selectedPackageIdStr = (selectedPackage as any)?._id?.toString() || selectedPackage?.toString() || '';
  const isSamePackage = Boolean(lastPackageIdStr && selectedPackageIdStr && lastPackageIdStr === selectedPackageIdStr);

  let startDate = new Date();
  // Same package renewals always queue up to extend the remaining period.
  // Different package upgrades honor the merchant's choice (instant vs queue).
  const isQueue = isSamePackage || subscription.activationType === 'queue';

  if (isQueue && lastActiveSub && lastActiveSub.endDate && !lastActiveSub.isTrial) {
    // Option: Queue after the current active subscription ends (0 ms gap)
    startDate = new Date(lastActiveSub.endDate);
  } else {
    // Option: Immediate upgrade from today (different package or no current active)
    startDate = new Date();
    // If there is an active previous subscription, expire it so new upgraded features take effect right away
    if (lastActiveSub && lastActiveSub.status === 'active') {
      lastActiveSub.status = 'expired';
      await lastActiveSub.save();
    }
  }

  const endDate = new Date(startDate);

  if (selectedPackage.billingCycle === 'yearly') {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  subscription.startDate = startDate;
  subscription.endDate = endDate;
  subscription.status = 'active';
  await subscription.save();

  // Every paid subscription gets free addon credits (formula: price/10 courier, price/10*2 abandoned)
  await grantBonusAddons(subscription);

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'SUBSCRIPTION_APPROVED',
      'Subscription Approved',
      `Your subscription to ${selectedPackage.name} has been approved and is now active.`,
      subscription._id,
      subscription.tenantId
    );
  }

  // Unlock referral points for the referrer now that the merchant has purchased a paid subscription
  if (subscription.tenantId) {
    try {
      await ReferralService.unlockReferralPointsForSubscription(subscription.tenantId.toString(), subscription);
      // Mark first-time referral discount as used so it cannot be claimed again
      await Tenant.findByIdAndUpdate(subscription.tenantId, {
        $set: { 'referralDiscount.used': true },
      });
    } catch (err) {
      console.error('Failed to unlock referral points:', err);
    }

    // Also sync and approve any related pending payment proof for this tenant
    try {
      const pendingPayment = await PlatformPaymentSubmission.findOne({
        tenantId: subscription.tenantId,
        purpose: { $in: ['package', 'renewal'] },
        status: 'pending',
      }).sort({ createdAt: -1 });

      if (pendingPayment) {
        pendingPayment.status = 'approved';
        pendingPayment.adminFeedback = 'Approved along with subscription activation';
        await pendingPayment.save();

        subscription.paidAmount = pendingPayment.amount;
        subscription.originalPrice = selectedPackage.price;
        if (pendingPayment.amount < selectedPackage.price) {
          const diff = selectedPackage.price - pendingPayment.amount;
          subscription.discountApplied = {
            discountType: 'percentage',
            discountValue: Math.round((diff / selectedPackage.price) * 100),
            discountAmount: diff,
            reason: 'Referral Discount',
          };
        }
        await subscription.save();
      }

      // Generate recurring affiliate commission if this merchant was referred by an Affiliate Partner
      await AffiliateCommissionService.processQualifyingPayment({
        tenantId: subscription.tenantId,
        subscription,
        paymentSubmission: pendingPayment || undefined,
      });
    } catch (err) {
      console.error('Failed to sync payment submission on subscription approval:', err);
    }
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());

  // Track Purchase authoritatively via CAPI only after verified subscription approval
  const verifiedPaidAmount = Number(
    subscription.paidAmount ?? subscription.originalPrice ?? selectedPackage?.price ?? 0
  );
  if (!subscription.isTrial && verifiedPaidAmount > 0 && subscription.tenantId) {
    PlatformCapiService.trackVerifiedSubscriptionPurchase({
      subscriptionId: subscription._id.toString(),
      endDate: subscription.endDate,
      tenantId: subscription.tenantId.toString(),
      packageName: selectedPackage?.name || 'Subscription Plan',
      packageId: selectedPackage?._id?.toString() || '',
      paidAmount: verifiedPaidAmount,
    }).catch(() => undefined);
  }

  return subscription;
};

const rejectSubscription = async (subscriptionId: string): Promise<ISubscription> => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) {
    throw new CustomError(404, 'Subscription request not found');
  }
  if (subscription.status !== 'pending') {
    throw new CustomError(400, 'Only pending subscriptions can be rejected');
  }

  subscription.status = 'cancelled';
  await subscription.save();

  // Also sync and reject any related pending payment proof for this tenant
  if (subscription.tenantId) {
    try {
      const pendingPayment = await PlatformPaymentSubmission.findOne({
        tenantId: subscription.tenantId,
        purpose: { $in: ['package', 'renewal'] },
        status: 'pending',
      }).sort({ createdAt: -1 });

      if (pendingPayment) {
        pendingPayment.status = 'rejected';
        pendingPayment.adminFeedback = 'Rejected along with subscription rejection';
        await pendingPayment.save();
      }
    } catch (err) {
      console.error('Failed to sync payment submission on subscription rejection:', err);
    }
  }

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'SUBSCRIPTION_REJECTED',
      'Subscription Rejected',
      `Your recent subscription request has been rejected. Please contact support.`,
      subscription._id,
      subscription.tenantId
    );
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const getAllSubscriptions = async (query: any): Promise<{ data: any[]; meta: any }> => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { search, status, sortBy, year, month, startDate, endDate } = query;

  let filter: any = {};
  if (status && status !== 'all') {
    if (status === 'warning_sent') {
      filter.expiryWarningSent = true;
    } else if (status === 'warning_not_sent') {
      filter.status = 'active';
      filter.expiryWarningSent = { $ne: true };
    } else if (status === 'expiring_soon') {
      const now = new Date();
      const windowEnd = new Date(now.getTime() + 48 * 60 * 60 * 1000);
      filter.status = 'active';
      filter.endDate = { $gt: now, $lte: windowEnd };
    } else {
      filter.status = status;
    }
  }

  let dateStart: Date | null = null;
  let dateEnd: Date | null = null;

  if (startDate && endDate) {
    dateStart = new Date(startDate);
    dateStart.setHours(0, 0, 0, 0);
    dateEnd = new Date(endDate);
    dateEnd.setHours(23, 59, 59, 999);
  } else if (year && year !== 'all') {
    const numYear = parseInt(year);
    if (month && month !== 'all') {
      const numMonth = parseInt(month);
      dateStart = new Date(numYear, numMonth - 1, 1, 0, 0, 0, 0);
      dateEnd = new Date(numYear, numMonth, 0, 23, 59, 59, 999);
    } else {
      dateStart = new Date(numYear, 0, 1, 0, 0, 0, 0);
      dateEnd = new Date(numYear, 11, 31, 23, 59, 59, 999);
    }
  }

  if (dateStart && dateEnd) {
    filter.$or = [
      { startDate: { $gte: dateStart, $lte: dateEnd } },
      { createdAt: { $gte: dateStart, $lte: dateEnd } },
    ];
  }

  if (search) {
    const tenants = await Tenant.find({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { domain: { $regex: search, $options: 'i' } }
      ]
    }).select('_id');
    const tenantIds = tenants.map(t => t._id);
    filter.tenantId = { $in: tenantIds };
  }

  let sortCriteria: any = { status: -1, createdAt: -1 };
  if (sortBy === 'newest') sortCriteria = { createdAt: -1 };
  else if (sortBy === 'oldest') sortCriteria = { createdAt: 1 };

  const [data, total] = await Promise.all([
    Subscription.find(filter)
      .populate({
        path: 'tenantId',
        populate: { path: 'ownerId', select: 'email name' }
      })
      .populate('packageId')
      .sort(sortCriteria)
      .skip(skip)
      .limit(limit)
      .lean(),
    Subscription.countDocuments(filter)
  ]);

  const now = new Date();
  const tenantIdsInPage = data
    .map((s: any) => s.tenantId?._id || s.tenantId)
    .filter(Boolean);

  const activeRunningSubs = await Subscription.find({
    tenantId: { $in: tenantIdsInPage },
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gte: now },
  })
    .select('tenantId _id')
    .lean();

  const activeTenantIdSet = new Set(
    activeRunningSubs.map((s: any) => s.tenantId.toString())
  );

  const enrichedData = data.map((sub: any) => {
    const tId = sub.tenantId?._id?.toString() || sub.tenantId?.toString();
    const hasRunningActivePlan = Boolean(tId && activeTenantIdSet.has(tId));
    const isQueued = sub.status === 'active' && sub.startDate && new Date(sub.startDate) > now;
    const canActivateEarly = Boolean(isQueued && !hasRunningActivePlan);

    if (sub.isTrial) {
      return {
        ...sub,
        hasRunningActivePlan,
        canActivateEarly,
      };
    }

    const pkgPrice = sub.packageId?.price || 0;
    const originalPrice = sub.originalPrice ?? pkgPrice;
    let paidAmount = sub.paidAmount ?? originalPrice;
    let discountApplied = sub.discountApplied;

    if (discountApplied) {
      const val = Number(discountApplied.discountValue || 0);
      const amt = Number(discountApplied.discountAmount || 0);
      if (val <= 0 && amt <= 0) {
        discountApplied = null;
      }
    }

    // A discount is only valid if paidAmount is strictly less than originalPrice
    if (!discountApplied || Number(paidAmount) >= Number(originalPrice)) {
      discountApplied = null;
    }

    if ((paidAmount === null || paidAmount === undefined || (paidAmount === 0 && pkgPrice > 0 && !discountApplied)) && pkgPrice > 0) {
      paidAmount = originalPrice;
    }

    return {
      ...sub,
      hasRunningActivePlan,
      canActivateEarly,
      paidAmount,
      originalPrice,
      discountApplied,
    };
  });

  return {
    data: enrichedData,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    }
  };
};

const activateEarly = async (tenantId: string, subscriptionId?: string): Promise<ISubscription> => {
  const query: any = {
    tenantId,
    status: 'active',
  };

  if (subscriptionId) {
    query._id = subscriptionId;
  } else {
    query.startDate = { $gt: new Date() };
  }

  const sub = await Subscription.findOne(query).sort({ startDate: 1 }).populate('packageId');
  if (!sub) {
    throw new CustomError(404, 'No upcoming subscription found to activate early');
  }

  // Safety check: Prevent early activation if another subscription is currently active and running
  const now = new Date();
  const currentRunningSub = await Subscription.findOne({
    tenantId,
    _id: { $ne: sub._id },
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gte: now },
  });

  if (currentRunningSub) {
    throw new CustomError(
      400,
      'The store already has an active subscription running. The renewed plan will start automatically without gap when the current plan ends.'
    );
  }

  const pkg = (sub.packageId as any) || (await Package.findById(sub.packageId));
  sub.startDate = new Date();
  const newEnd = new Date(sub.startDate);
  if (pkg?.billingCycle === 'yearly') {
    newEnd.setFullYear(newEnd.getFullYear() + 1);
  } else {
    newEnd.setMonth(newEnd.getMonth() + 1);
  }
  sub.endDate = newEnd;
  sub.status = 'active';
  await sub.save();

  await notifySubscriptionUpdate(tenantId);
  return sub;
};

const updateSubscription = async (subscriptionId: string, payload: any): Promise<ISubscription> => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) {
    throw new CustomError(404, 'Subscription not found');
  }

  const prevStatus = subscription.status;
  if (payload.startDate) subscription.startDate = new Date(payload.startDate);
  if (payload.endDate) subscription.endDate = new Date(payload.endDate);
  if (payload.status) subscription.status = payload.status;
  
  await subscription.save();

  // If this subscription was cancelled, and admin requested activateNextImmediately:
  if (payload.status === 'cancelled' && prevStatus !== 'cancelled') {
    try {
      await AffiliateCommissionService.reverseCommission({
        subscriptionId: subscription._id,
        reason: 'Subscription cancelled by administrator',
      });
    } catch (_) {}
    if (payload.activateNextImmediately) {
      try {
        await activateEarly(subscription.tenantId.toString());
      } catch (_) {}
    }
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const deleteSubscription = async (subscriptionId: string): Promise<void> => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) {
    throw new CustomError(404, 'Subscription not found');
  }
  await Subscription.deleteOne({ _id: subscriptionId });
  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
};

const purchaseAddon = async (tenantId: string, payload: { addonId: string }): Promise<ISubscription> => {
  const now = new Date();
  let subscription = await Subscription.findOne({
    tenantId,
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gte: now },
  })
    .sort({ startDate: 1 })
    .populate('packageId');

  if (!subscription) {
    subscription = await Subscription.findOne({ tenantId, status: 'active' })
      .sort({ endDate: -1 })
      .populate('packageId');
  }

  if (!subscription) {
    throw new CustomError(404, 'Active subscription not found for this tenant');
  }

  if (subscription.isTrial) {
    throw new CustomError(400, 'Addons cannot be purchased during a free trial. Please upgrade to a paid plan first.');
  }

  const addon = await Addon.findById(payload.addonId);
  if (!addon || !addon.isActive) {
    throw new CustomError(404, 'Addon not found or is inactive');
  }

  // Validate package tier eligibility
  if (addon.applicablePlans && addon.applicablePlans.length > 0) {
    const pkg: any = subscription.packageId;
    const planName = (pkg?.name || '').trim().toLowerCase();
    const isAllowed = addon.applicablePlans.some((p: string) => planName.includes(p.toLowerCase()));
    if (!isAllowed) {
      const planNames = addon.applicablePlans
        .map((p: string) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' or ');
      throw new CustomError(
        403,
        `This add-on is exclusive to ${planNames} plan subscribers. Please upgrade your subscription plan to activate this add-on.`
      );
    }
  }

  subscription.purchasedAddons = subscription.purchasedAddons || [];
  
  const existing = subscription.purchasedAddons.find(pa => pa.addonId.toString() === payload.addonId);
  if (existing) {
    if (existing.status === 'rejected' || existing.status === 'terminated' || existing.status === 'inactive') {
      existing.status = 'pending';
      existing.isActive = false;
      existing.used = 0;
      existing.limit = addon.defaultLimit;
      existing.requestedAt = new Date();
      
      await subscription.save();
      await syncSubscriptionCacheNow(String(tenantId), { emitSocket: false });
      return subscription;
    } else if (existing.status === 'active' && existing.used >= existing.limit && existing.limit > 0) {
      existing.status = 'pending';
      existing.isActive = false; // Temporarily disable until approved
      existing.requestedAt = new Date();
      
      await subscription.save();
      await syncSubscriptionCacheNow(String(tenantId), { emitSocket: false });
      return subscription;
    } else if (existing.status === 'pending') {
      throw new CustomError(400, 'Addon request is already pending approval');
    } else {
      throw new CustomError(400, 'Addon is already active');
    }
  }

  subscription.purchasedAddons.push({
    addonId: addon._id as any,
    limit: addon.defaultLimit,
    used: 0,
    isActive: false,
    status: 'pending',
    requestedAt: new Date(),
  });

  await subscription.save();
  await syncSubscriptionCacheNow(String(tenantId), { emitSocket: false });

  // Dispatch notifications & socket updates in the background so API responds immediately
  setImmediate(async () => {
    try {
      const [tenant, superAdmins] = await Promise.all([
        Tenant.findById(tenantId).select('ownerId name domain').lean(),
        User.find({ role: 'super_admin' }).select('_id').lean(),
      ]);

      const tasks: Promise<any>[] = [];
      if (tenant && tenant.ownerId) {
        tasks.push(
          notificationService.createNotification(
            tenant.ownerId,
            'ADDON_REQUESTED',
            'Addon Requested',
            `Your request for ${addon.name} has been received and is pending approval.`,
            addon._id,
            tenantId
          )
        );
        for (const admin of superAdmins) {
          tasks.push(
            notificationService.createNotification(
              admin._id,
              'ADDON_REQUESTED',
              'New Addon Request',
              `Tenant ${tenant.name || tenant.domain || 'unknown'} has requested the addon ${addon.name}.`,
              addon._id,
              tenantId
            )
          );
        }
      }
      tasks.push(notifySubscriptionUpdate((subscription as any)?.tenantId?.toString()));
      await Promise.allSettled(tasks);
    } catch (err) {
      console.error('Failed to dispatch purchaseAddon notifications:', err);
    }
  });

  return subscription;
};

const getAllAddonRequests = async (query: any): Promise<{ data: any[]; meta: any; stats: any }> => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { search, status, sortBy } = query || {};

  const ver = await CacheService.getVersion(CacheKeys.adminAddonRequestsVersion());
  const cacheKey = CacheKeys.adminAddonRequestsList(ver, {
    page,
    limit,
    search: typeof search === 'string' ? search.trim().toLowerCase() : '',
    status: status || 'all',
    sortBy: sortBy || 'newest',
  });

  const { value } = await CacheService.getOrSet(
    cacheKey,
    async () => {
      // Single parallel wave of lean projected queries (avoids duplicate/sequential Mongoose populates)
      const [subscriptions, resourcePurchases, payments, addonsCatalog] = await Promise.all([
        Subscription.find({ 'purchasedAddons.0': { $exists: true } })
          .select('tenantId purchasedAddons createdAt updatedAt')
          .lean(),
        ResourceAddonPurchase.find()
          .select('tenantId addonId category quantity quantityBytes totalPrice status snapshot paymentSubmissionId expiresAt createdAt')
          .lean(),
        PlatformPaymentSubmission.find({ purpose: 'addon' })
          .select('tenantId purposeTitle transactionId provider senderNumber amount status resourceAddonPurchaseId createdAt')
          .sort({ createdAt: -1 })
          .lean(),
        Addon.find().select('-createdAt -updatedAt -__v').lean(),
      ]);

      // Collect unique tenantIds across both subscription addons and resource addons in one batch lookup
      const tenantIdSet = new Set<string>();
      for (const s of subscriptions) {
        if (s.tenantId) tenantIdSet.add(String(s.tenantId));
      }
      for (const rp of resourcePurchases) {
        if (rp.tenantId) tenantIdSet.add(String(rp.tenantId));
      }

      const tenants = tenantIdSet.size > 0
        ? await Tenant.find({ _id: { $in: Array.from(tenantIdSet) } })
            .select('name domain slug customDomain domainStatus isPlatformDemo')
            .lean()
        : [];

      const tenantMap = new Map<string, any>();
      for (const t of tenants) {
        tenantMap.set(String(t._id), t);
      }

      const addonCatalogMap = new Map<string, any>();
      for (const a of addonsCatalog) {
        addonCatalogMap.set(String(a._id), a);
      }

      // Pre-index payments for O(1) lookup instead of O(N * P) linear scans
      const paymentById = new Map<string, any>();
      const paymentByResourcePurchaseId = new Map<string, any>();
      const paymentsByTenantId = new Map<string, any[]>();

      for (const p of payments) {
        if (p._id) paymentById.set(String(p._id), p);
        if ((p as any).resourceAddonPurchaseId) {
          const rpId = String((p as any).resourceAddonPurchaseId);
          if (!paymentByResourcePurchaseId.has(rpId)) {
            paymentByResourcePurchaseId.set(rpId, p);
          }
        }
        if (p.tenantId) {
          const tKey = String(p.tenantId);
          let list = paymentsByTenantId.get(tKey);
          if (!list) {
            list = [];
            paymentsByTenantId.set(tKey, list);
          }
          list.push(p);
        }
      }

      let allAddons: any[] = [];

      for (const sub of subscriptions) {
        const tenantIdStr = sub.tenantId ? String(sub.tenantId) : '';
        const tenantObj = tenantMap.get(tenantIdStr) || null;
        const tenantPayments = paymentsByTenantId.get(tenantIdStr) || [];

        sub.purchasedAddons?.forEach((addon: any) => {
          let requestedAt = addon.requestedAt;
          if (!requestedAt && addon._id) {
            const idStr = addon._id.toString();
            if (idStr.length === 24) {
              const ts = parseInt(idStr.substring(0, 8), 16) * 1000;
              if (!isNaN(ts) && ts > 0) {
                requestedAt = new Date(ts);
              }
            }
          }
          if (!requestedAt) {
            requestedAt = (sub as any).updatedAt || (sub as any).createdAt || new Date();
          }

          const rawAddonId = addon.addonId?._id ? String(addon.addonId._id) : addon.addonId ? String(addon.addonId) : '';
          const addonDetails = addonCatalogMap.get(rawAddonId) || null;
          const addonNameLower = (addonDetails?.name || '').trim().toLowerCase();

          const matchingPayment = addonNameLower
            ? tenantPayments.find((p) => {
                const pTitle = (p.purposeTitle || '').trim().toLowerCase();
                return pTitle && (pTitle.includes(addonNameLower) || addonNameLower.includes(pTitle));
              })
            : undefined;

          allAddons.push({
            subscriptionId: sub._id,
            tenant: tenantObj,
            addonId: addon._id,
            addonDetails,
            limit:
              addonDetails?.slug === 'ai_product_autofill'
                ? Math.max(addon.limit || 0, addonDetails?.defaultLimit || 0)
                : addon.limit || 0,
            used: addon.used || 0,
            status: addon.status || (addon.isActive ? 'active' : 'pending'),
            requestedAt,
            paymentStatus: matchingPayment?.status || 'none',
            paymentInfo: matchingPayment ? {
              _id: matchingPayment._id,
              transactionId: matchingPayment.transactionId,
              provider: matchingPayment.provider,
              senderNumber: matchingPayment.senderNumber,
              amount: matchingPayment.amount,
              status: matchingPayment.status,
              createdAt: matchingPayment.createdAt
            } : null,
          });
        });
      }

      // Include Resource & Bandwidth add-on purchases
      for (const rp of resourcePurchases as any[]) {
        const rpIdStr = String(rp._id);
        const paymentSub =
          (rp.paymentSubmissionId ? paymentById.get(String(rp.paymentSubmissionId)) : null) ||
          paymentByResourcePurchaseId.get(rpIdStr) ||
          null;

        const totalBytes = Number(rp.quantityBytes || 0) * Math.max(1, Number(rp.quantity || 1));
        const limitMb = totalBytes > 0 ? Math.round((totalBytes / (1024 * 1024)) * 100) / 100 : 0;
        const mappedStatus = rp.status === 'refunded' ? 'terminated' : rp.status;
        const tenantObj = rp.tenantId ? (tenantMap.get(String(rp.tenantId)) || null) : null;

        allAddons.push({
          isResourceAddon: true,
          resourcePurchaseId: rp._id,
          resourceCategory: rp.category,
          subscriptionId: rp._id,
          tenant: tenantObj,
          addonId: rp._id,
          addonDetails: {
            _id: rp.addonId,
            name: `${rp.snapshot?.name || 'Resource Add-on'}${Number(rp.quantity || 1) > 1 ? ` x${rp.quantity}` : ''}`,
            price: rp.totalPrice || 0,
            category: rp.category,
            billingCycle: rp.snapshot?.durationType || 'monthly',
          },
          limit: limitMb,
          limitUnit: 'MB',
          totalBytes,
          used: 0,
          status: mappedStatus,
          requestedAt: rp.createdAt || new Date(),
          expiresAt: rp.expiresAt || null,
          paymentStatus: paymentSub?.status || 'none',
          paymentInfo: paymentSub
            ? {
                _id: paymentSub._id,
                transactionId: paymentSub.transactionId,
                provider: paymentSub.provider,
                senderNumber: paymentSub.senderNumber,
                amount: paymentSub.amount,
                status: paymentSub.status,
                createdAt: paymentSub.createdAt,
              }
            : null,
        });
      }

      const stats = {
        totalActive: 0,
        totalPending: 0,
        totalInactive: 0,
        totalTerminated: 0,
        totalRejected: 0,
        totalRevenue: 0,
      };

      for (const a of allAddons) {
        if (a.status === 'active') stats.totalActive++;
        else if (a.status === 'pending') stats.totalPending++;
        else if (a.status === 'inactive') stats.totalInactive++;
        else if (a.status === 'terminated') stats.totalTerminated++;
        else if (a.status === 'rejected') stats.totalRejected++;

        if (!a.tenant?.isPlatformDemo && a.status !== 'pending' && a.status !== 'rejected') {
          stats.totalRevenue += a.addonDetails?.price || 0;
        }
      }

      if (status && status !== 'all') {
        allAddons = allAddons.filter(a => a.status === status);
      }

      if (search) {
        const searchLower = String(search).toLowerCase();
        allAddons = allAddons.filter(a =>
          a.tenant?.name?.toLowerCase().includes(searchLower) ||
          a.tenant?.domain?.toLowerCase().includes(searchLower)
        );
      }

      const getTimestamp = (val: any): number => {
        if (!val) return 0;
        const time = new Date(val).getTime();
        return isNaN(time) ? 0 : time;
      };

      allAddons.sort((a, b) => {
        const timeA = getTimestamp(a.requestedAt);
        const timeB = getTimestamp(b.requestedAt);
        if (sortBy === 'oldest') {
          return timeA - timeB;
        }
        return timeB - timeA;
      });

      const total = allAddons.length;
      const paginatedData = allAddons.slice(skip, skip + limit);

      return {
        data: paginatedData,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        stats,
      };
    },
    {
      group: 'admin_dashboard',
      ttlSeconds: 45,
    }
  );

  return value;
};

const approveAddonRequest = async (subscriptionId: string, addonId: string) => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) throw new CustomError(404, 'Subscription not found');

  const addonIndex = subscription.purchasedAddons?.findIndex(a => a._id?.toString() === addonId);
  if (addonIndex === undefined || addonIndex === -1) throw new CustomError(404, 'Addon request not found');

  const addon = subscription.purchasedAddons![addonIndex];
  if (!addon) throw new CustomError(404, 'Addon not found');

  const addonDoc = await Addon.findById(addon.addonId);
  if (!addonDoc) throw new CustomError(404, 'Addon details not found');

  // Ensure add-on approval is NOT possible without an approved/confirmed payment
  const latestPayment = await PlatformPaymentSubmission.findOne({
    tenantId: subscription.tenantId,
    purpose: 'addon',
    $or: [
      { purposeTitle: { $regex: new RegExp(`^${addonDoc.name.trim()}$`, 'i') } },
      { purposeTitle: { $regex: new RegExp(addonDoc.name.trim(), 'i') } },
    ]
  }).sort({ createdAt: -1 });

  if (!latestPayment || latestPayment.status !== 'approved') {
    if (!latestPayment) {
      throw new CustomError(
        400,
        'Cannot approve add-on request without payment confirmation. No payment proof has been submitted yet for this add-on.'
      );
    }
    if (latestPayment.status === 'pending') {
      throw new CustomError(
        400,
        'Cannot approve add-on request while payment verification is pending. Please verify and approve the payment proof under Payment Proof Verifications (TrxID) first.'
      );
    }
    if (latestPayment.status === 'rejected') {
      throw new CustomError(
        400,
        'Cannot approve add-on request because its payment proof was rejected. The merchant must submit a valid payment proof first.'
      );
    }
  }

  // If the addon was repurchased (limit exceeded), add the new limit
  if (addon.used >= addon.limit && addon.limit > 0) {
    addon.limit += addonDoc.defaultLimit;
  }

  addon.status = 'active';
  addon.isActive = true;

  await subscription.save();

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'ADDON_APPROVED',
      'Addon Approved',
      `Your request for ${addonDoc.name} has been approved.`,
      addon._id,
      subscription.tenantId
    );
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const deactivateAddonRequest = async (subscriptionId: string, addonId: string) => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) throw new CustomError(404, 'Subscription not found');

  const addonIndex = subscription.purchasedAddons?.findIndex(a => a._id?.toString() === addonId);
  if (addonIndex === undefined || addonIndex === -1) throw new CustomError(404, 'Addon request not found');

  const addon = subscription.purchasedAddons![addonIndex];
  if (!addon) throw new CustomError(404, 'Addon not found');

  const addonDoc = await Addon.findById(addon.addonId);

  addon.status = 'inactive';
  addon.isActive = false;

  await subscription.save();

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'ADDON_DEACTIVATED',
      'Addon Temporarily On Hold',
      `Your addon ${addonDoc?.name || ''} is temporarily on hold. Please contact support or re-activate in your dashboard.`,
      addon._id,
      subscription.tenantId
    );
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const reactivateAddonRequest = async (subscriptionId: string, addonId: string) => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) throw new CustomError(404, 'Subscription not found');

  const addonIndex = subscription.purchasedAddons?.findIndex(a => a._id?.toString() === addonId);
  if (addonIndex === undefined || addonIndex === -1) throw new CustomError(404, 'Addon request not found');

  const addon = subscription.purchasedAddons![addonIndex];
  if (!addon) throw new CustomError(404, 'Addon not found');

  const addonDoc = await Addon.findById(addon.addonId);

  if (addonDoc) {
    const latestPayment = await PlatformPaymentSubmission.findOne({
      tenantId: subscription.tenantId,
      purpose: 'addon',
      $or: [
        { purposeTitle: { $regex: new RegExp(`^${addonDoc.name.trim()}$`, 'i') } },
        { purposeTitle: { $regex: new RegExp(addonDoc.name.trim(), 'i') } },
      ]
    }).sort({ createdAt: -1 });

    if (!latestPayment || latestPayment.status !== 'approved') {
      throw new CustomError(
        400,
        'Cannot reactivate add-on without payment confirmation. No approved payment proof found for this add-on.'
      );
    }
  }

  addon.status = 'active';
  addon.isActive = true;

  await subscription.save();

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'ADDON_REACTIVATED',
      'Addon Reactivated',
      `Your addon ${addonDoc?.name || ''} has been reactivated.`,
      addon._id,
      subscription.tenantId
    );
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const extendAddonLimit = async (subscriptionId: string, addonId: string, extraLimit?: number) => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) throw new CustomError(404, 'Subscription not found');

  const addonIndex = subscription.purchasedAddons?.findIndex(a => a._id?.toString() === addonId);
  if (addonIndex === undefined || addonIndex === -1) throw new CustomError(404, 'Addon request not found');

  const addon = subscription.purchasedAddons![addonIndex];
  if (!addon) throw new CustomError(404, 'Addon not found');

  const addonDoc = await Addon.findById(addon.addonId);
  const increment = Number(extraLimit) || addonDoc?.defaultLimit || 50;

  addon.limit += increment;
  addon.status = 'active';
  addon.isActive = true;

  await subscription.save();

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'ADDON_LIMIT_EXTENDED',
      'Addon Limit Extended',
      `Your limit for ${addonDoc?.name || 'addon'} has been extended by ${increment} units.`,
      addon._id,
      subscription.tenantId
    );
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const terminateAddonRequest = async (subscriptionId: string, addonId: string) => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) throw new CustomError(404, 'Subscription not found');

  const addonIndex = subscription.purchasedAddons?.findIndex(a => a._id?.toString() === addonId);
  if (addonIndex === undefined || addonIndex === -1) throw new CustomError(404, 'Addon request not found');

  const addon = subscription.purchasedAddons![addonIndex];
  if (!addon) throw new CustomError(404, 'Addon not found');

  const addonDoc = await Addon.findById(addon.addonId);

  addon.status = 'terminated';
  addon.isActive = false;

  await subscription.save();

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'ADDON_TERMINATED',
      'Addon Terminated',
      `Your addon ${addonDoc?.name || ''} has been terminated by Super Admin.`,
      addon._id,
      subscription.tenantId
    );
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const rejectAddonRequest = async (subscriptionId: string, addonId: string) => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) throw new CustomError(404, 'Subscription not found');

  const addonIndex = subscription.purchasedAddons?.findIndex(a => a._id?.toString() === addonId);
  if (addonIndex === undefined || addonIndex === -1) throw new CustomError(404, 'Addon request not found');

  const addon = subscription.purchasedAddons![addonIndex];
  if (!addon) throw new CustomError(404, 'Addon not found');

  addon.status = 'rejected';
  addon.isActive = false;

  await subscription.save();

  // Automatically mark any pending payment submission for this addon as rejected
  if (addon.addonId) {
    const addonDoc = await Addon.findById(addon.addonId);
    if (addonDoc) {
      await PlatformPaymentSubmission.updateMany(
        {
          tenantId: subscription.tenantId,
          purpose: 'addon',
          purposeTitle: { $regex: new RegExp(`^${addonDoc.name.trim()}$`, 'i') },
          status: 'pending',
        },
        { status: 'rejected' }
      );
    }
  }

  const tenant = await Tenant.findById(subscription.tenantId);
  if (tenant && tenant.ownerId) {
    await notificationService.createNotification(
      tenant.ownerId,
      'ADDON_REJECTED',
      'Addon Rejected',
      `Your request for an addon has been rejected.`,
      addon._id,
      subscription.tenantId
    );
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

const removeAddon = async (subscriptionId: string, addonId: string) => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) throw new CustomError(404, 'Subscription not found');

  const addonIndex = subscription.purchasedAddons?.findIndex(a => a._id?.toString() === addonId);
  if (addonIndex === undefined || addonIndex === -1) throw new CustomError(404, 'Addon request not found');

  const removedAddon = subscription.purchasedAddons![addonIndex];
  subscription.purchasedAddons?.splice(addonIndex, 1);

  await subscription.save();

  // If the removed addon has an addonId, clean up any associated payment submissions
  if (removedAddon?.addonId) {
    try {
      const addonDoc = await Addon.findById(removedAddon.addonId);
      if (addonDoc) {
        await PlatformPaymentSubmission.deleteMany({
          tenantId: subscription.tenantId,
          purpose: 'addon',
          purposeTitle: { $regex: new RegExp(`^${addonDoc.name.trim()}$`, 'i') },
        });
      }
    } catch (e) {
      // Ignore cleanup error if already removed
    }
  }

  await notifySubscriptionUpdate((subscription as any)?.tenantId?.toString());
  return subscription;
};

export const SubscriptionService = {
  assignPackage,
  getTenantSubscription,
  syncSubscriptionCache,
  requestPackage,
  approveSubscription,
  rejectSubscription,
  getAllSubscriptions,
  updateSubscription,
  deleteSubscription,
  purchaseAddon,
  getAllAddonRequests,
  approveAddonRequest,
  deactivateAddonRequest,
  reactivateAddonRequest,
  extendAddonLimit,
  terminateAddonRequest,
  rejectAddonRequest,
  removeAddon,
  activateEarly,
};
