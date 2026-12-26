import CustomError from '../../helpers/CustomError';
import { paginationHelper } from '../../helpers/paginationHelper';
import { IReferral } from './referral.interface';
import {
  Referral,
  ReferralUsage,
  ReferralReward,
  ReferralWithdrawal,
} from './referral.model';
import { Tenant } from '../tenant/tenant.model';
import { User } from '../auth/auth.model';
import { Subscription } from '../subscription/subscription.model';
import { Package } from '../package/package.model';
import { notificationService } from '../notification/notification.service';
import { AffiliateReferralService } from '../affiliate/services/referral.service';
import { CacheService } from '../../services/cache/cache.service';
import { CacheKeys } from '../../services/cache/cache.keys';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';

/**
 * Validates a referral code for registration or public verification.
 */
const validateCode = async (code: string) => {
  if (!code || typeof code !== 'string') {
    throw new CustomError(400, 'Referral code is required.');
  }

  const cleanCode = code.trim().toUpperCase();
  const referral = await Referral.findOne({ code: cleanCode });

  if (!referral) {
    // Check if the code belongs to an active Affiliate Partner
    const affiliateResult = await AffiliateReferralService.validateAffiliateCode(cleanCode);
    if (affiliateResult) {
      return affiliateResult;
    }
    throw new CustomError(404, 'Invalid referral code. Please check and try again.');
  }

  if (!referral.isActive) {
    throw new CustomError(400, 'This referral code is currently deactivated.');
  }

  if (referral.expiresAt && new Date(referral.expiresAt).getTime() < Date.now()) {
    throw new CustomError(400, 'This referral code has expired.');
  }

  if (typeof referral.maxUses === 'number' && referral.maxUses > 0 && referral.usedCount >= referral.maxUses) {
    throw new CustomError(400, 'This referral code has reached its maximum usage limit.');
  }

  return {
    valid: true,
    code: referral.code,
    offerType: referral.offerType || 'trial_extension',
    extraDays: referral.extraDays ?? 10,
    discountType: referral.discountType || 'percentage',
    discountValue: referral.discountValue || 0,
    description: referral.description || '',
    referrerName: referral.referrerName || '',
    isMerchantCode: referral.isMerchantCode || false,
  };
};

/**
 * Creates a new referral code by super admin.
 */
const createReferral = async (payload: Partial<IReferral>) => {
  if (!payload.code || !payload.code.trim()) {
    throw new CustomError(400, 'Referral code is required.');
  }

  const cleanCode = payload.code.trim().toUpperCase();

  const existing = await Referral.findOne({ code: cleanCode });
  if (existing) {
    throw new CustomError(409, `Referral code "${cleanCode}" already exists.`);
  }

  const extraDays = Number(payload.extraDays) > 0 ? Number(payload.extraDays) : 10;
  const maxUses = payload.maxUses && Number(payload.maxUses) > 0 ? Number(payload.maxUses) : null;
  const expiresAt = payload.expiresAt ? new Date(payload.expiresAt) : null;

  const referral = new Referral({
    code: cleanCode,
    offerType: payload.offerType || 'trial_extension',
    extraDays,
    discountType: payload.discountType || 'percentage',
    discountValue: Number(payload.discountValue) >= 0 ? Number(payload.discountValue) : 0,
    description: payload.description?.trim() || '',
    referrerName: payload.referrerName?.trim() || '',
    referrerUserId: payload.referrerUserId || null,
    referrerTenantId: payload.referrerTenantId || null,
    isMerchantCode: Boolean(payload.isMerchantCode),
    pointsPerReferral: payload.pointsPerReferral !== undefined ? Number(payload.pointsPerReferral) : 20,
    maxUses,
    usedCount: 0,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
    expiresAt,
  });

  return await referral.save();
};

/**
 * Super Admin: Get all referrals with pagination, search, and overview statistics.
 */
const getAllReferrals = async (query: any) => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { search, status, sortBy = 'createdAt', sortOrder = 'desc' } = query;

  const filter: any = {};

  if (search) {
    const searchRegex = { $regex: search.trim(), $options: 'i' };
    filter.$or = [
      { code: searchRegex },
      { referrerName: searchRegex },
      { description: searchRegex },
    ];
  }

  const now = new Date();
  if (status === 'active') {
    filter.isActive = true;
    filter.$or = [
      { expiresAt: null },
      { expiresAt: { $gt: now } },
    ];
  } else if (status === 'inactive') {
    filter.isActive = false;
  } else if (status === 'expired') {
    filter.expiresAt = { $lte: now };
  }

  const sort: any = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const [data, total, statsAggregation] = await Promise.all([
    Referral.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Referral.countDocuments(filter),
    Referral.aggregate([
      {
        $group: {
          _id: null,
          totalCodes: { $sum: 1 },
          activeCodes: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$isActive', true] },
                    {
                      $or: [
                        { $eq: ['$expiresAt', null] },
                        { $gt: ['$expiresAt', now] },
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
          totalUses: { $sum: '$usedCount' },
          totalDaysGranted: {
            $sum: {
              $multiply: ['$usedCount', '$extraDays'],
            },
          },
        },
      },
    ]),
  ]);

  const stats = statsAggregation[0] || {
    totalCodes: 0,
    activeCodes: 0,
    totalUses: 0,
    totalDaysGranted: 0,
  };

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPage: Math.ceil(total / limit) || 1,
    },
    stats,
  };
};

/**
 * Get single referral by ID.
 */
const getReferralById = async (id: string) => {
  const referral = await Referral.findById(id);
  if (!referral) {
    throw new CustomError(404, 'Referral code not found.');
  }
  return referral;
};

/**
 * Update referral details.
 */
const updateReferral = async (id: string, payload: Partial<IReferral>) => {
  const referral = await Referral.findById(id);
  if (!referral) {
    throw new CustomError(404, 'Referral code not found.');
  }

  if (payload.code && payload.code.trim().toUpperCase() !== referral.code) {
    const cleanCode = payload.code.trim().toUpperCase();
    const existing = await Referral.findOne({ code: cleanCode, _id: { $ne: id } });
    if (existing) {
      throw new CustomError(409, `Referral code "${cleanCode}" is already taken.`);
    }
    referral.code = cleanCode;
  }

  if (payload.offerType !== undefined) {
    referral.offerType = payload.offerType as any;
  }
  if (payload.discountType !== undefined) {
    referral.discountType = payload.discountType as any;
  }
  if (payload.discountValue !== undefined) {
    referral.discountValue = Number(payload.discountValue) >= 0 ? Number(payload.discountValue) : 0;
  }
  if (payload.extraDays !== undefined) {
    referral.extraDays = Number(payload.extraDays) >= 0 ? Number(payload.extraDays) : 0;
  }
  if (payload.pointsPerReferral !== undefined) {
    referral.pointsPerReferral = Number(payload.pointsPerReferral) >= 0 ? Number(payload.pointsPerReferral) : 0;
  }
  if (payload.description !== undefined) {
    referral.description = payload.description.trim();
  }
  if (payload.referrerName !== undefined) {
    referral.referrerName = payload.referrerName.trim();
  }
  if (payload.maxUses !== undefined) {
    referral.maxUses = payload.maxUses && Number(payload.maxUses) > 0 ? Number(payload.maxUses) : null;
  }
  if (payload.expiresAt !== undefined) {
    referral.expiresAt = payload.expiresAt ? new Date(payload.expiresAt) : null;
  }
  if (payload.isActive !== undefined) {
    referral.isActive = Boolean(payload.isActive);
  }

  const saved = await referral.save();
  if (saved.referrerTenantId) {
    void CacheInvalidation.invalidateMerchantReferral(String(saved.referrerTenantId));
  }
  return saved;
};

/**
 * Toggle active / inactive status of a referral code.
 */
const toggleStatus = async (id: string) => {
  const referral = await Referral.findById(id);
  if (!referral) {
    throw new CustomError(404, 'Referral code not found.');
  }

  referral.isActive = !referral.isActive;
  const saved = await referral.save();
  if (saved.referrerTenantId) {
    void CacheInvalidation.invalidateMerchantReferral(String(saved.referrerTenantId));
  }
  return saved;
};

/**
 * Delete a referral code.
 */
const deleteReferral = async (id: string) => {
  const referral = await Referral.findById(id);
  if (!referral) {
    throw new CustomError(404, 'Referral code not found.');
  }

  const refTenantId = referral.referrerTenantId ? String(referral.referrerTenantId) : '';
  await Referral.findByIdAndDelete(id);
  if (refTenantId) {
    void CacheInvalidation.invalidateMerchantReferral(refTenantId);
  }
  return { message: 'Referral code deleted successfully.' };
};

/**
 * Get referral usages/redemptions with pagination and search.
 */
const getReferralUsages = async (query: any) => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { search, referralCode } = query;

  const filter: any = {};
  if (referralCode) {
    filter.referralCode = referralCode.trim().toUpperCase();
  }
  if (search) {
    const searchRegex = { $regex: search.trim(), $options: 'i' };
    filter.$or = [
      { referralCode: searchRegex },
      { referredEmail: searchRegex },
      { referredStoreName: searchRegex },
    ];
  }

  const [data, total] = await Promise.all([
    ReferralUsage.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('referredUserId', 'name email phone')
      .populate('referredTenantId', 'name slug')
      .populate('referrerUserId', 'name email')
      .populate('referrerTenantId', 'name slug')
      .lean(),
    ReferralUsage.countDocuments(filter),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPage: Math.ceil(total / limit) || 1,
    },
  };
};

// ============================================================================
// MERCHANT REFERRAL PROGRAM & POINTS SYSTEM
// ============================================================================

/**
 * Get or create a merchant's personal referral code & points wallet.
 */
const getOrCreateMerchantReferral = async (userId: string, tenantId: string) => {
  const cacheKey = CacheKeys.merchantReferralSummary(String(tenantId));
  const { value } = await CacheService.getOrSet(
    cacheKey,
    async () => {
      // Run all 5 independent MongoDB reads in ONE parallel round-trip with .lean()
      const [tenant, existingReferral, existingReward, referralsList, withdrawals] = await Promise.all([
        Tenant.findById(tenantId).select('name slug').lean(),
        Referral.findOne({ referrerTenantId: tenantId, isMerchantCode: true })
          .select('code pointsPerReferral extraDays')
          .lean(),
        ReferralReward.findOne({ tenantId })
          .select('usablePoints pendingPoints totalPoints withdrawnPoints totalTakaWithdrawn')
          .lean(),
        ReferralUsage.find({ referrerTenantId: tenantId })
          .sort({ createdAt: -1 })
          .limit(50)
          .populate('referredUserId', 'name email')
          .populate('referredTenantId', 'name slug')
          .lean(),
        ReferralWithdrawal.find({ tenantId })
          .sort({ createdAt: -1 })
          .limit(20)
          .lean(),
      ]);

      if (!tenant) {
        throw new CustomError(404, 'Store not found.');
      }

      let referral: any = existingReferral;
      if (!referral) {
        const rawName = (tenant.name || tenant.slug || 'SHOP')
          .replace(/[^A-Za-z0-9]/g, '')
          .toUpperCase()
          .slice(0, 8);
        const cleanPrefix = rawName.length >= 3 ? rawName : 'SHOP';
        const randomSuffix = Math.floor(100 + Math.random() * 900);
        const code = `${cleanPrefix}${randomSuffix}`;

        try {
          const created = await Referral.create({
            code,
            offerType: 'trial_extension',
            extraDays: 10,
            description: `Referral code for ${tenant.name}`,
            referrerName: tenant.name,
            referrerUserId: userId,
            referrerTenantId: tenantId,
            isMerchantCode: true,
            pointsPerReferral: 20,
            isActive: true,
            maxUses: null,
          });
          referral = created.toObject();
        } catch (createErr: any) {
          referral = await Referral.findOne({
            referrerTenantId: tenantId,
            isMerchantCode: true,
          })
            .select('code pointsPerReferral extraDays')
            .lean();
          if (!referral) throw createErr;
        }
      }

      let reward: any = existingReward;
      if (!reward) {
        try {
          const createdReward = await ReferralReward.create({
            tenantId,
            userId,
            totalPoints: 0,
            pendingPoints: 0,
            usablePoints: 0,
            withdrawnPoints: 0,
            totalTakaWithdrawn: 0,
          });
          reward = createdReward.toObject();
        } catch (rewardErr: any) {
          reward = await ReferralReward.findOne({ tenantId })
            .select('usablePoints pendingPoints totalPoints withdrawnPoints totalTakaWithdrawn')
            .lean();
          if (!reward) throw rewardErr;
        }
      }

      return {
        referralCode: referral.code,
        referralLink: `/register?ref=${referral.code}`,
        pointsPerReferral: referral.pointsPerReferral || 20,
        extraDaysForFriend: referral.extraDays || 10,
        wallet: {
          usablePoints: reward.usablePoints || 0,
          pendingPoints: reward.pendingPoints || 0,
          totalPoints: reward.totalPoints || 0,
          withdrawnPoints: reward.withdrawnPoints || 0,
          totalTakaWithdrawn: reward.totalTakaWithdrawn || 0,
          usableTaka: reward.usablePoints || 0, // 1 point = 1 Taka
          pendingTaka: reward.pendingPoints || 0,
        },
        referralsList,
        withdrawals,
      };
    },
    {
      group: 'merchant_dashboard',
      ttlSeconds: 120,
    }
  );

  return value;
};

/**
 * Triggered when a tenant purchases/activates a paid subscription for the 1st time.
 * Unlocks referral points for the referrer:
 * If the referred merchant purchases a 1-year (yearly) plan, referrer gets 100 points (৳100).
 * Otherwise (e.g. monthly), referrer gets standard points (20 points / ৳20).
 */
const unlockReferralPointsForSubscription = async (
  referredTenantId: string,
  subscriptionOrPackage?: any
) => {
  // Find pending referral usages for this referred tenant
  const usages = await ReferralUsage.find({
    referredTenantId,
    pointsStatus: 'pending',
  });

  if (!usages || usages.length === 0) {
    return;
  }

  // Determine if this subscription is a 1-year plan
  let pkg: any = subscriptionOrPackage?.packageId;
  if (!pkg && subscriptionOrPackage?.packageId) {
    try {
      pkg = await Package.findById(subscriptionOrPackage.packageId);
    } catch (e) {
      // ignore
    }
  }

  if (!pkg) {
    if (subscriptionOrPackage?.billingCycle || subscriptionOrPackage?.name) {
      pkg = subscriptionOrPackage;
    }
  }

  if (!pkg) {
    // Look up latest paid/pending subscription for this tenant
    try {
      const latestSub = await Subscription.findOne({
        tenantId: referredTenantId,
        status: { $in: ['active', 'pending'] },
        isTrial: { $ne: true },
      })
        .populate('packageId')
        .sort({ createdAt: -1 });

      if (latestSub && latestSub.packageId) {
        pkg = latestSub.packageId;
      }
    } catch (e) {
      // ignore
    }
  }

  const durationDays =
    subscriptionOrPackage?.startDate && subscriptionOrPackage?.endDate
      ? (new Date(subscriptionOrPackage.endDate).getTime() -
          new Date(subscriptionOrPackage.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
      : 0;

  const isYearly =
    pkg?.billingCycle === 'yearly' ||
    (pkg?.name && /year|annual|1\s*year|৩৬৫/i.test(pkg.name)) ||
    durationDays >= 200;

  for (const usage of usages) {
    if (!usage.referrerTenantId) continue;

    const initialPendingPoints = usage.pointsAwarded || 20;
    // 1-Year plan = 100 points; monthly/other = standard points (default 20)
    const finalPointsToAward = isYearly ? 100 : initialPendingPoints;

    // Update usage status to 'usable' and persist final awarded points
    usage.pointsAwarded = finalPointsToAward;
    usage.pointsStatus = 'usable';
    usage.activatedAt = new Date();
    await usage.save();

    // Update referrer's wallet
    const reward = await ReferralReward.findOne({ tenantId: usage.referrerTenantId });
    if (reward) {
      reward.pendingPoints = Math.max(0, (reward.pendingPoints || 0) - initialPendingPoints);
      reward.usablePoints = (reward.usablePoints || 0) + finalPointsToAward;
      reward.totalPoints = Math.max(
        0,
        (reward.totalPoints || 0) - initialPendingPoints + finalPointsToAward
      );
      await reward.save();
    }
    void CacheInvalidation.invalidateMerchantReferral(String(usage.referrerTenantId));

    // Send real-time notification to the referrer
    try {
      const referrerTenant = await Tenant.findById(usage.referrerTenantId);
      if (referrerTenant && referrerTenant.ownerId) {
        const planLabel = isYearly ? '1-Year plan' : 'Monthly plan';
        await notificationService.createNotification(
          referrerTenant.ownerId,
          'REFERRAL_REWARD_UNLOCKED',
          'Referral Reward Earned! 🎉',
          `Your referred merchant (${usage.referredStoreName || 'Friend Store'}) activated a ${planLabel}. You received ${finalPointsToAward} Points (৳${finalPointsToAward})!`,
          usage._id,
          usage.referrerTenantId
        );
      }
    } catch (notifErr) {
      console.error('Failed to notify referrer about referral points:', notifErr);
    }
  }
};

/**
 * Merchant requests to convert usable points into Taka (bKash/Nagad/Rocket/Bank).
 */
const requestPointsWithdrawal = async (
  userId: string,
  tenantId: string,
  payload: {
    points: number;
    paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Bank';
    accountNumber: string;
    accountDetails?: string;
  }
) => {
  const points = Number(payload.points);
  if (!points || points < 100) {
    throw new CustomError(400, 'Minimum withdrawal amount is 100 points (৳100).');
  }

  if (!payload.paymentMethod || !payload.accountNumber?.trim()) {
    throw new CustomError(400, 'Please provide payment method and account number.');
  }

  const reward = await ReferralReward.findOne({ tenantId });
  if (!reward || reward.usablePoints < points) {
    throw new CustomError(
      400,
      `Insufficient usable points. You have ${reward?.usablePoints || 0} usable points.`
    );
  }

  // Deduct usable points immediately and hold
  reward.usablePoints -= points;
  await reward.save();

  const withdrawal = new ReferralWithdrawal({
    tenantId,
    userId,
    points,
    takaAmount: points, // 1 point = 1 Taka
    paymentMethod: payload.paymentMethod,
    accountNumber: payload.accountNumber.trim(),
    accountDetails: payload.accountDetails?.trim() || '',
    status: 'pending',
    createdAt: new Date(),
  });

  const savedWithdrawal = await withdrawal.save();
  void CacheInvalidation.invalidateMerchantReferral(String(tenantId));
  return savedWithdrawal;
};

/**
 * Super Admin: Get all merchant withdrawal requests with status filter and pagination.
 */
const getAllWithdrawals = async (query: any) => {
  const { page, limit, skip } = paginationHelper(query?.page, query?.limit);
  const { status, search } = query;

  const filter: any = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  const [data, total] = await Promise.all([
    ReferralWithdrawal.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name email phone')
      .populate('tenantId', 'name slug')
      .lean(),
    ReferralWithdrawal.countDocuments(filter),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPage: Math.ceil(total / limit) || 1,
    },
  };
};

/**
 * Super Admin: Approve or Reject points withdrawal request.
 */
const processWithdrawal = async (
  withdrawalId: string,
  status: 'approved' | 'rejected',
  adminFeedback?: string
) => {
  const withdrawal = await ReferralWithdrawal.findById(withdrawalId);
  if (!withdrawal) {
    throw new CustomError(404, 'Withdrawal request not found.');
  }

  if (withdrawal.status !== 'pending') {
    throw new CustomError(400, `This withdrawal has already been ${withdrawal.status}.`);
  }

  const reward = await ReferralReward.findOne({ tenantId: withdrawal.tenantId });

  if (status === 'approved') {
    withdrawal.status = 'approved';
    withdrawal.adminFeedback = adminFeedback || 'Processed successfully';
    withdrawal.processedAt = new Date();

    if (reward) {
      reward.withdrawnPoints += withdrawal.points;
      reward.totalTakaWithdrawn += withdrawal.takaAmount;
      await reward.save();
    }
  } else if (status === 'rejected') {
    withdrawal.status = 'rejected';
    withdrawal.adminFeedback = adminFeedback || 'Request rejected';
    withdrawal.processedAt = new Date();

    // Refund points back to usablePoints
    if (reward) {
      reward.usablePoints += withdrawal.points;
      await reward.save();
    }
  }

  const savedWithdrawal = await withdrawal.save();
  if (withdrawal.tenantId) {
    void CacheInvalidation.invalidateMerchantReferral(String(withdrawal.tenantId));
  }
  return savedWithdrawal;
};

export const ReferralService = {
  validateCode,
  createReferral,
  getAllReferrals,
  getReferralById,
  updateReferral,
  toggleStatus,
  deleteReferral,
  getReferralUsages,
  // Merchant program & points
  getOrCreateMerchantReferral,
  unlockReferralPointsForSubscription,
  requestPointsWithdrawal,
  getAllWithdrawals,
  processWithdrawal,
};
