import mongoose, { Types } from 'mongoose';
import CustomError from '../../helpers/CustomError';
import { paginationHelper } from '../../helpers/paginationHelper';
import { normalizeBDPhone } from '../../utils/phoneHelper';
import { Product } from '../product/product.model';
import { Tenant } from '../tenant/tenant.model';
import { Order } from '../order/order.model';
import {
  ICoupon,
  ICouponAnalytics,
  ICouponValidationItemInput,
  ICouponValidationResult,
  MAX_COUPONS_PER_MERCHANT,
  TCouponComputedStatus,
} from './coupon.interface';
import { Coupon, CouponRedemption } from './coupon.model';

export const computeCouponStatus = (
  coupon: Pick<
    ICoupon,
    | 'isActive'
    | 'startDate'
    | 'expiryDate'
    | 'usageLimit'
    | 'usedCount'
    | 'pendingCount'
    | 'maxTotalDiscountBudget'
    | 'totalDiscountGiven'
    | 'pendingDiscountAmount'
  >,
  now: Date = new Date()
): TCouponComputedStatus => {
  if (!coupon.isActive) return 'INACTIVE';
  if (now.getTime() < new Date(coupon.startDate).getTime()) return 'SCHEDULED';
  if (now.getTime() > new Date(coupon.expiryDate).getTime()) return 'EXPIRED';

  const consumedQty = (coupon.usedCount || 0) + (coupon.pendingCount || 0);
  if (consumedQty >= coupon.usageLimit) return 'EXHAUSTED';

  if (
    typeof coupon.maxTotalDiscountBudget === 'number' &&
    coupon.maxTotalDiscountBudget > 0 &&
    (coupon.totalDiscountGiven || 0) + (coupon.pendingDiscountAmount || 0) >=
      coupon.maxTotalDiscountBudget
  ) {
    return 'EXHAUSTED';
  }

  return 'ACTIVE';
};

const formatCouponResponse = (coupon: any, now: Date = new Date()) => {
  const obj = typeof coupon.toObject === 'function' ? coupon.toObject() : { ...coupon };
  const usedCount = obj.usedCount || 0;
  const pendingCount = obj.pendingCount || 0;
  const remainingQuantity = Math.max(0, (obj.usageLimit || 0) - (usedCount + pendingCount));
  const computedStatus = computeCouponStatus(obj, now);

  return {
    ...obj,
    usedCount,
    pendingCount,
    remainingQuantity,
    computedStatus,
  };
};

const createCoupon = async (
  tenantId: string,
  userId: string,
  payload: Partial<ICoupon>
) => {
  const normalizedCode = (payload.code || '').trim().toUpperCase();
  if (!normalizedCode) {
    throw new CustomError(400, 'Coupon code is required');
  }

  const createWithinSession = async (session: mongoose.ClientSession | null) => {
    if (session) {
      // Write-lock the merchant tenant document inside the transaction so concurrent
      // coupon creation requests for the same merchant serialize cleanly.
      await Tenant.findByIdAndUpdate(
        tenantId,
        { $set: { updatedAt: new Date() } },
        { session }
      );
    }

    const countQuery = Coupon.countDocuments({ tenantId });
    if (session) countQuery.session(session);
    const totalExisting = await countQuery;

    if (totalExisting >= MAX_COUPONS_PER_MERCHANT) {
      throw new CustomError(
        400,
        `Maximum coupon limit (${MAX_COUPONS_PER_MERCHANT}) reached for your store. Expired or inactive coupons still count toward this limit.`
      );
    }

    const dupQuery = Coupon.findOne({ tenantId, code: normalizedCode }).select('_id');
    if (session) dupQuery.session(session);
    const duplicate = await dupQuery.lean();
    if (duplicate) {
      throw new CustomError(409, `Coupon code "${normalizedCode}" already exists in your store.`);
    }

    const docPayload: Record<string, any> = {
      ...payload,
      tenantId: new Types.ObjectId(tenantId),
      ...(userId && Types.ObjectId.isValid(userId)
        ? { createdBy: new Types.ObjectId(userId) }
        : {}),
      code: normalizedCode,
      usedCount: 0,
      pendingCount: 0,
      totalDiscountGiven: 0,
      pendingDiscountAmount: 0,
      reversedDiscountAmount: 0,
    };

    const created = session
      ? await new Coupon(docPayload).save({ session })
      : await Coupon.create(docPayload);

    return formatCouponResponse(created);
  };

  const session = await mongoose.startSession();
  try {
    let result: any;
    try {
      await session.withTransaction(async () => {
        result = await createWithinSession(session);
      });
      return result;
    } catch (txErr: any) {
      // Fallback for standalone MongoDB instances in local dev that do not support replica-set transactions
      const msg = String(txErr?.message || '');
      if (
        txErr?.code === 20 ||
        msg.includes('Transaction numbers are only allowed on a replica set') ||
        msg.includes('replica set')
      ) {
        return await createWithinSession(null);
      }
      throw txErr;
    }
  } catch (err: any) {
    if (err?.code === 11000) {
      throw new CustomError(409, `Coupon code "${normalizedCode}" already exists in your store.`);
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

const getCouponsByTenant = async (tenantId: string, query: any = {}) => {
  const { page, limit, skip } = paginationHelper(query.page, query.limit);
  const now = new Date();

  const filter: Record<string, any> = {
    tenantId: new Types.ObjectId(tenantId),
  };

  if (query.search && String(query.search).trim()) {
    const term = String(query.search).trim();
    filter.$or = [
      { code: { $regex: term, $options: 'i' } },
      { name: { $regex: term, $options: 'i' } },
    ];
  }

  if (query.discountType && query.discountType !== 'all') {
    filter.discountType = query.discountType;
  }

  if (query.dateFrom || query.dateTo) {
    const dateFilter: Record<string, Date> = {};
    if (query.dateFrom) dateFilter.$gte = new Date(query.dateFrom);
    if (query.dateTo) {
      const end = new Date(query.dateTo);
      end.setHours(23, 59, 59, 999);
      dateFilter.$lte = end;
    }
    filter.expiryDate = dateFilter;
  }

  if (query.status && query.status !== 'all') {
    const statusUpper = String(query.status).toUpperCase();
    if (statusUpper === 'INACTIVE') {
      filter.isActive = false;
    } else if (statusUpper === 'SCHEDULED') {
      filter.isActive = true;
      filter.startDate = { $gt: now };
    } else if (statusUpper === 'EXPIRED') {
      filter.isActive = true;
      filter.startDate = { $lte: now };
      filter.expiryDate = { $lt: now };
    } else if (statusUpper === 'EXHAUSTED') {
      filter.isActive = true;
      filter.startDate = { $lte: now };
      filter.expiryDate = { $gte: now };
      filter.$expr = {
        $gte: [{ $add: ['$usedCount', '$pendingCount'] }, '$usageLimit'],
      };
    } else if (statusUpper === 'ACTIVE') {
      filter.isActive = true;
      filter.startDate = { $lte: now };
      filter.expiryDate = { $gte: now };
      filter.$expr = {
        $lt: [{ $add: ['$usedCount', '$pendingCount'] }, '$usageLimit'],
      };
    }
  }

  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (query.sortBy) {
    case 'oldest':
      sortObj = { createdAt: 1 };
      break;
    case 'most_used':
      sortObj = { usedCount: -1, createdAt: -1 };
      break;
    case 'highest_discount':
      sortObj = { discountValue: -1, createdAt: -1 };
      break;
    case 'newest':
    default:
      sortObj = { createdAt: sortOrder === 1 ? 1 : -1 };
      break;
  }

  const tenantObjectId = new Types.ObjectId(tenantId);

  const [coupons, total, summaryAgg] = await Promise.all([
    Coupon.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Coupon.countDocuments(filter),
    Coupon.aggregate([
      { $match: { tenantId: tenantObjectId } },
      {
        $group: {
          _id: null,
          totalCoupons: { $sum: 1 },
          totalRedemptions: { $sum: '$usedCount' },
          totalDiscountGiven: { $sum: '$totalDiscountGiven' },
          activeCoupons: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$isActive', true] },
                    { $lte: ['$startDate', now] },
                    { $gte: ['$expiryDate', now] },
                    { $lt: [{ $add: ['$usedCount', '$pendingCount'] }, '$usageLimit'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const summaryRow = summaryAgg[0] || {
    totalCoupons: 0,
    totalRedemptions: 0,
    totalDiscountGiven: 0,
    activeCoupons: 0,
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    data: coupons.map((c) => formatCouponResponse(c, now)),
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      summary: {
        totalCoupons: summaryRow.totalCoupons,
        maxCoupons: MAX_COUPONS_PER_MERCHANT,
        availableSlots: Math.max(0, MAX_COUPONS_PER_MERCHANT - summaryRow.totalCoupons),
        activeCoupons: summaryRow.activeCoupons,
        totalRedemptions: summaryRow.totalRedemptions,
        totalDiscountGiven: summaryRow.totalDiscountGiven,
      },
    },
  };
};

const getCouponById = async (id: string, tenantId: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid coupon ID');
  }
  const coupon = await Coupon.findOne({ _id: id, tenantId }).lean();
  if (!coupon) {
    throw new CustomError(404, 'Coupon not found');
  }
  return formatCouponResponse(coupon);
};

const updateCoupon = async (
  id: string,
  tenantId: string,
  payload: Partial<ICoupon>
) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid coupon ID');
  }

  const existing = await Coupon.findOne({ _id: id, tenantId });
  if (!existing) {
    throw new CustomError(404, 'Coupon not found');
  }

  const updateFields: Record<string, any> = { ...payload };
  delete updateFields.tenantId;
  delete updateFields.createdBy;
  delete updateFields.usedCount;
  delete updateFields.pendingCount;
  delete updateFields.totalDiscountGiven;
  delete updateFields.pendingDiscountAmount;
  delete updateFields.reversedDiscountAmount;

  if (updateFields.code) {
    updateFields.code = String(updateFields.code).trim().toUpperCase();
  }

  const nextStartDate = updateFields.startDate
    ? new Date(updateFields.startDate)
    : existing.startDate;
  const nextExpiryDate = updateFields.expiryDate
    ? new Date(updateFields.expiryDate)
    : existing.expiryDate;
  if (nextExpiryDate.getTime() <= nextStartDate.getTime()) {
    throw new CustomError(400, 'Expiry date must be after start date');
  }

  if (
    updateFields.usageLimit !== undefined &&
    updateFields.usageLimit < existing.usedCount + existing.pendingCount
  ) {
    throw new CustomError(
      400,
      `Usage limit cannot be less than already used/pending redemptions (${existing.usedCount + existing.pendingCount}).`
    );
  }

  try {
    const updated = await Coupon.findOneAndUpdate(
      { _id: id, tenantId },
      { $set: updateFields },
      { returnDocument: 'after', runValidators: true }
    );
    if (!updated) {
      throw new CustomError(404, 'Coupon not found');
    }
    return formatCouponResponse(updated);
  } catch (err: any) {
    if (err?.code === 11000) {
      throw new CustomError(
        409,
        `Coupon code "${updateFields.code}" already exists in your store.`
      );
    }
    throw err;
  }
};

const toggleCouponStatus = async (
  id: string,
  tenantId: string,
  isActive: boolean
) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid coupon ID');
  }
  const updated = await Coupon.findOneAndUpdate(
    { _id: id, tenantId },
    { $set: { isActive } },
    { returnDocument: 'after' }
  );
  if (!updated) {
    throw new CustomError(404, 'Coupon not found');
  }
  return formatCouponResponse(updated);
};

const deleteCoupon = async (id: string, tenantId: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid coupon ID');
  }
  const coupon = await Coupon.findOne({ _id: id, tenantId });
  if (!coupon) {
    throw new CustomError(404, 'Coupon not found');
  }

  const hasRedemptions = await CouponRedemption.exists({
    tenantId,
    couponId: coupon._id,
  });
  if (hasRedemptions) {
    throw new CustomError(
      400,
      'Coupons with existing order redemptions cannot be deleted to preserve financial history. You can deactivate it instead.'
    );
  }

  await Coupon.deleteOne({ _id: coupon._id, tenantId });
  return { deleted: true, id: coupon._id };
};

const getCouponAnalytics = async (
  id: string,
  tenantId: string
): Promise<ICouponAnalytics> => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid coupon ID');
  }

  const coupon = await Coupon.findOne({ _id: id, tenantId }).lean();
  if (!coupon) {
    throw new CustomError(404, 'Coupon not found');
  }

  const redemptionAgg = await CouponRedemption.aggregate([
    {
      $match: {
        tenantId: new Types.ObjectId(tenantId),
        couponId: new Types.ObjectId(id),
      },
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalDiscount: { $sum: '$appliedDiscount' },
      },
    },
  ]);

  let completedCount = 0;
  let completedDiscount = 0;
  let pendingCount = 0;
  let pendingDiscount = 0;
  let reversedDiscount = 0;
  let totalOrdersGenerated = 0;

  for (const row of redemptionAgg) {
    totalOrdersGenerated += row.count;
    if (row._id === 'completed') {
      completedCount = row.count;
      completedDiscount = row.totalDiscount;
    } else if (row._id === 'pending') {
      pendingCount = row.count;
      pendingDiscount = row.totalDiscount;
    } else if (row._id === 'reversed') {
      reversedDiscount = row.totalDiscount;
    }
  }

  const remainingQuantity = Math.max(
    0,
    coupon.usageLimit - (completedCount + pendingCount)
  );

  return {
    couponId: String(coupon._id),
    code: coupon.code,
    name: coupon.name,
    status: computeCouponStatus(coupon),
    totalQuantity: coupon.usageLimit,
    usedCount: completedCount,
    pendingCount,
    remainingQuantity,
    totalSuccessfulRedemptions: completedCount,
    totalDiscountGiven: completedDiscount,
    totalCustomerSavings: completedDiscount,
    pendingDiscount,
    reversedDiscount,
    totalOrdersGenerated,
    maxTotalDiscountBudget: coupon.maxTotalDiscountBudget ?? null,
  };
};

const validateCouponForOrder = async (params: {
  tenantId: string;
  code: string;
  items: ICouponValidationItemInput[];
  customerPhone?: string;
  shippingCharge?: number;
}): Promise<ICouponValidationResult> => {
  const { tenantId, code, items, customerPhone, shippingCharge = 0 } = params;
  const normalizedCode = (code || '').trim().toUpperCase();
  const now = new Date();

  const coupon = await Coupon.findOne({
    tenantId,
    code: normalizedCode,
  }).lean();

  if (!coupon) {
    throw new CustomError(404, 'Invalid coupon code.');
  }

  if (!coupon.isActive) {
    throw new CustomError(400, 'This coupon is not active.');
  }

  if (now.getTime() < new Date(coupon.startDate).getTime()) {
    throw new CustomError(400, 'This coupon is not available yet.');
  }

  if (now.getTime() > new Date(coupon.expiryDate).getTime()) {
    throw new CustomError(400, 'This coupon has expired.');
  }

  const consumedQty = (coupon.usedCount || 0) + (coupon.pendingCount || 0);
  if (consumedQty >= coupon.usageLimit) {
    throw new CustomError(400, 'Coupon usage limit has been reached.');
  }

  if (
    typeof coupon.maxTotalDiscountBudget === 'number' &&
    coupon.maxTotalDiscountBudget > 0 &&
    (coupon.totalDiscountGiven || 0) + (coupon.pendingDiscountAmount || 0) >=
      coupon.maxTotalDiscountBudget
  ) {
    throw new CustomError(400, 'Coupon discount budget has been exhausted.');
  }

  // Fetch real product prices & categories from DB (never trust client-sent prices)
  const productIds = Array.from(
    new Set(items.map((item) => String(item.productId)))
  );
  const dbProducts = await Product.find(
    { _id: { $in: productIds }, tenantId },
    { _id: 1, discountedPrice: 1, originalPrice: 1, categoryId: 1 }
  ).lean();

  const productMap = new Map<string, any>(
    dbProducts.map((p: any) => [String(p._id), p])
  );

  let trustedSubTotal = 0;
  let eligibleSubTotal = 0;

  const hasProductScope =
    Array.isArray(coupon.applicableProducts) &&
    coupon.applicableProducts.length > 0;
  const hasCategoryScope =
    Array.isArray(coupon.applicableCategories) &&
    coupon.applicableCategories.length > 0;
  const allowedProductSet = new Set(
    (coupon.applicableProducts || []).map((id) => String(id))
  );
  const allowedCategorySet = new Set(
    (coupon.applicableCategories || []).map((id) => String(id))
  );

  for (const item of items) {
    const dbProduct = productMap.get(String(item.productId));
    if (!dbProduct) {
      throw new CustomError(
        400,
        'One or more items in your cart do not belong to this store.'
      );
    }

    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const unitPrice = dbProduct.discountedPrice ?? dbProduct.originalPrice ?? 0;
    const lineTotal = unitPrice * qty;
    trustedSubTotal += lineTotal;

    const matchesProduct =
      !hasProductScope || allowedProductSet.has(String(dbProduct._id));
    const matchesCategory =
      !hasCategoryScope ||
      (dbProduct.categoryId &&
        allowedCategorySet.has(String(dbProduct.categoryId)));

    if (
      (!hasProductScope && !hasCategoryScope) ||
      (hasProductScope && hasCategoryScope
        ? matchesProduct || matchesCategory
        : matchesProduct && matchesCategory)
    ) {
      eligibleSubTotal += lineTotal;
    }
  }

  trustedSubTotal = Math.round(trustedSubTotal);
  eligibleSubTotal = Math.round(eligibleSubTotal);

  if ((hasProductScope || hasCategoryScope) && eligibleSubTotal <= 0) {
    throw new CustomError(
      400,
      'This coupon is not applicable to selected products.'
    );
  }

  if (coupon.minOrderAmount > 0 && trustedSubTotal < coupon.minOrderAmount) {
    throw new CustomError(
      400,
      `Minimum order amount of ৳${coupon.minOrderAmount.toLocaleString()} is required to use this coupon.`
    );
  }

  if (customerPhone && customerPhone.trim()) {
    const cleanPhone = normalizeBDPhone(customerPhone.trim());

    if (coupon.customerEligibility === 'new') {
      const priorOrder = await Order.exists({
        tenantId,
        customerPhone: { $in: [cleanPhone, customerPhone.trim()] },
        status: { $nin: ['cancelled', 'returned'] },
      });
      if (priorOrder) {
        throw new CustomError(
          400,
          'This coupon is valid for new customers only.'
        );
      }
    }

    const customerRedemptions = await CouponRedemption.countDocuments({
      tenantId,
      couponId: coupon._id,
      customerPhone: { $in: [cleanPhone, customerPhone.trim()] },
      status: { $in: ['pending', 'completed'] },
    });

    if (customerRedemptions >= (coupon.perCustomerLimit || 1)) {
      throw new CustomError(
        400,
        'You have already used this coupon the maximum number of times.'
      );
    }
  }

  let discountAmount = 0;
  let waivedShipping = false;

  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((eligibleSubTotal * coupon.discountValue) / 100);
    if (
      typeof coupon.maxDiscountAmount === 'number' &&
      coupon.maxDiscountAmount > 0
    ) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
    }
    discountAmount = Math.min(discountAmount, eligibleSubTotal);
  } else if (coupon.discountType === 'fixed') {
    discountAmount = Math.min(eligibleSubTotal, Math.round(coupon.discountValue));
  } else if (coupon.discountType === 'free_shipping') {
    waivedShipping = true;
    discountAmount = 0;
  }

  // Respect optional monetary discount budget if configured
  if (
    typeof coupon.maxTotalDiscountBudget === 'number' &&
    coupon.maxTotalDiscountBudget > 0
  ) {
    const remainingBudget = Math.max(
      0,
      coupon.maxTotalDiscountBudget -
        ((coupon.totalDiscountGiven || 0) + (coupon.pendingDiscountAmount || 0))
    );
    discountAmount = Math.min(discountAmount, Math.round(remainingBudget));
    if (coupon.discountType !== 'free_shipping' && discountAmount <= 0) {
      throw new CustomError(400, 'Coupon discount budget has been exhausted.');
    }
  }

  const effectiveShipping = waivedShipping ? 0 : Math.max(0, Math.round(shippingCharge));
  const finalTotal = Math.max(0, trustedSubTotal - discountAmount + effectiveShipping);

  return {
    valid: true,
    status: 'ACTIVE',
    couponId: String(coupon._id),
    code: coupon.code,
    name: coupon.name,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount,
    waivedShipping,
    subTotal: trustedSubTotal,
    shippingCharge: effectiveShipping,
    finalTotal,
    message: waivedShipping
      ? `Coupon "${coupon.code}" applied! Free shipping unlocked.`
      : `Coupon "${coupon.code}" applied! You save ৳${discountAmount.toLocaleString()}.`,
  };
};

const reserveCouponForOrder = async (params: {
  tenantId: string;
  couponId: string;
  couponCode: string;
  orderId: string;
  orderNumber: string;
  customerPhone: string;
  appliedDiscount: number;
  initialStatus?: 'pending' | 'completed';
}) => {
  const {
    tenantId,
    couponId,
    couponCode,
    orderId,
    orderNumber,
    customerPhone,
    appliedDiscount,
    initialStatus = 'pending',
  } = params;

  const now = new Date();
  const cleanPhone = normalizeBDPhone(customerPhone || '');

  const incFields =
    initialStatus === 'completed'
      ? { usedCount: 1, totalDiscountGiven: appliedDiscount }
      : { pendingCount: 1, pendingDiscountAmount: appliedDiscount };

  // Atomic conditional update ensures concurrent orders cannot exceed usageLimit
  const reserved = await Coupon.findOneAndUpdate(
    {
      _id: couponId,
      tenantId,
      isActive: true,
      startDate: { $lte: now },
      expiryDate: { $gte: now },
      $expr: {
        $lt: [{ $add: ['$usedCount', '$pendingCount'] }, '$usageLimit'],
      },
    },
    { $inc: incFields },
    { returnDocument: 'after' }
  );

  if (!reserved) {
    throw new CustomError(400, 'Coupon usage limit has been reached or coupon is no longer valid.');
  }

  try {
    await CouponRedemption.create({
      tenantId: new Types.ObjectId(tenantId),
      couponId: new Types.ObjectId(couponId),
      couponCode: couponCode.trim().toUpperCase(),
      orderId: new Types.ObjectId(orderId),
      orderNumber,
      customerPhone: cleanPhone || customerPhone,
      appliedDiscount,
      status: initialStatus,
    });
  } catch (err) {
    // Roll back atomic reservation if redemption record creation fails (e.g. duplicate orderId)
    const rollbackFields =
      initialStatus === 'completed'
        ? { usedCount: -1, totalDiscountGiven: -appliedDiscount }
        : { pendingCount: -1, pendingDiscountAmount: -appliedDiscount };
    await Coupon.updateOne({ _id: couponId, tenantId }, { $inc: rollbackFields });
    throw err;
  }
};

const syncOrderCouponLifecycle = async (params: {
  orderId: string;
  tenantId: string;
  newOrderStatus: string;
  newPaymentStatus: string;
}) => {
  const { orderId, tenantId, newOrderStatus, newPaymentStatus } = params;

  const redemption = await CouponRedemption.findOne({ orderId, tenantId });
  if (!redemption) return;

  const isFailedOrCancelled =
    ['cancelled', 'returned'].includes(newOrderStatus) ||
    ['failed', 'refunded'].includes(newPaymentStatus);

  const isCompleted =
    !isFailedOrCancelled &&
    (['confirmed', 'shipped', 'delivered'].includes(newOrderStatus) ||
      newPaymentStatus === 'paid');

  const targetStatus = isFailedOrCancelled
    ? 'reversed'
    : isCompleted
      ? 'completed'
      : 'pending';

  if (redemption.status === targetStatus) return;

  const prevStatus = redemption.status;
  const updatedRedemption = await CouponRedemption.findOneAndUpdate(
    { _id: redemption._id, status: prevStatus },
    { $set: { status: targetStatus } },
    { returnDocument: 'after' }
  );
  if (!updatedRedemption) return;

  const amt = redemption.appliedDiscount || 0;

  if (prevStatus === 'pending' && targetStatus === 'completed') {
    await Coupon.updateOne(
      { _id: redemption.couponId, tenantId },
      {
        $inc: {
          pendingCount: -1,
          usedCount: 1,
          pendingDiscountAmount: -amt,
          totalDiscountGiven: amt,
        },
      }
    );
  } else if (prevStatus === 'pending' && targetStatus === 'reversed') {
    await Coupon.updateOne(
      { _id: redemption.couponId, tenantId },
      {
        $inc: {
          pendingCount: -1,
          pendingDiscountAmount: -amt,
          reversedDiscountAmount: amt,
        },
      }
    );
  } else if (prevStatus === 'completed' && targetStatus === 'reversed') {
    await Coupon.updateOne(
      { _id: redemption.couponId, tenantId },
      {
        $inc: {
          usedCount: -1,
          totalDiscountGiven: -amt,
          reversedDiscountAmount: amt,
        },
      }
    );
  }
};

const releaseCouponOnOrderDelete = async (orderId: string, tenantId: string) => {
  const redemption = await CouponRedemption.findOne({ orderId, tenantId });
  if (!redemption || redemption.status === 'reversed') return;

  const prevStatus = redemption.status;
  redemption.status = 'reversed';
  await redemption.save();

  const amt = redemption.appliedDiscount || 0;
  if (prevStatus === 'pending') {
    await Coupon.updateOne(
      { _id: redemption.couponId, tenantId },
      {
        $inc: {
          pendingCount: -1,
          pendingDiscountAmount: -amt,
          reversedDiscountAmount: amt,
        },
      }
    );
  } else if (prevStatus === 'completed') {
    await Coupon.updateOne(
      { _id: redemption.couponId, tenantId },
      {
        $inc: {
          usedCount: -1,
          totalDiscountGiven: -amt,
          reversedDiscountAmount: amt,
        },
      }
    );
  }
};

const hasActiveCoupons = async (
  tenantId: string
): Promise<{ hasActiveCoupons: boolean }> => {
  const now = new Date();
  const activeCoupon = await Coupon.exists({
    tenantId: new Types.ObjectId(tenantId),
    isActive: true,
    startDate: { $lte: now },
    expiryDate: { $gte: now },
    $and: [
      {
        $expr: {
          $lt: [{ $add: ['$usedCount', '$pendingCount'] }, '$usageLimit'],
        },
      },
      {
        $or: [
          { maxTotalDiscountBudget: null },
          { maxTotalDiscountBudget: { $exists: false } },
          { maxTotalDiscountBudget: { $lte: 0 } },
          {
            $expr: {
              $lt: [
                { $add: ['$totalDiscountGiven', '$pendingDiscountAmount'] },
                '$maxTotalDiscountBudget',
              ],
            },
          },
        ],
      },
    ],
  });

  return { hasActiveCoupons: Boolean(activeCoupon) };
};

export const CouponService = {
  createCoupon,
  getCouponsByTenant,
  getCouponById,
  updateCoupon,
  toggleCouponStatus,
  deleteCoupon,
  getCouponAnalytics,
  validateCouponForOrder,
  hasActiveCoupons,
  reserveCouponForOrder,
  syncOrderCouponLifecycle,
  releaseCouponOnOrderDelete,
};
