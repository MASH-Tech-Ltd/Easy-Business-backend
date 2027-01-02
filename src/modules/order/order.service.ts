import { Types } from 'mongoose';
import { Order } from './order.model';
import CustomError from '../../helpers/CustomError';
import { IOrder } from './order.interface';
import { Customer } from '../customer/customer.model';
import { Product } from '../product/product.model';
import { LandingPage } from '../landingPage/landingPage.model';
import { Courier } from '../courier/courier.model';
import { Subscription } from '../subscription/subscription.model';
import { getIO } from '../../socket';
import { notificationService } from '../notification/notification.service';
import { SmsService } from '../notification/sms.service';
import { Theme } from '../theme/theme.model';
import { computeShipping } from '../../utils/computeShipping';
import { paginationHelper } from '../../helpers/paginationHelper';
import { User } from '../auth/auth.model';
import { normalizeBDPhone } from '../../utils/phoneHelper';
import { BlockedPhoneService } from '../blockedPhone/blockedPhone.service';
import { TenantCapiService } from '../analytics/tenantCapi.service';
import { CouponService } from '../coupon/coupon.service';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';
import { CheckoutLead } from '../checkoutLead/checkoutLead.model';

const removeConvertedCheckoutLead = async (tenantId: any, rawPhone?: string) => {
  const clean = (rawPhone || '').trim();
  if (!tenantId || !clean) return;
  const normalized = normalizeBDPhone(clean);
  const phones = Array.from(
    new Set(
      [clean, normalized, normalized ? `88${normalized}` : '', normalized ? `+88${normalized}` : ''].filter(Boolean)
    )
  );
  if (phones.length === 0) return;
  await CheckoutLead.deleteMany({
    tenantId,
    customerPhone: { $in: phones },
  });
};

const generateUniqueOrderId = async (): Promise<string> => {
  let newOrderId = '';
  let isUnique = false;
  while (!isUnique) {
    newOrderId = Math.floor(100000 + Math.random() * 900000).toString();
    const existing = await Order.findOne({ orderId: newOrderId }).select('_id').lean();
    if (!existing) isUnique = true;
  }
  return newOrderId;
};

const createOrder = async (payload: IOrder): Promise<IOrder> => {
  let couponReservation: {
    couponId: string;
    couponCode: string;
    appliedDiscount: number;
  } | null = null;

  try {
    // ── Step 1: Run phone block check, product lookup, and theme shipping lookup in parallel ──
    const productIds = payload.items.map((item: any) => item.productId);
    const [isBlockedPhone, dbProducts, dbLandingPages, theme] = await Promise.all([
      BlockedPhoneService.isPhoneBlockedForTenant(
        String(payload.tenantId),
        payload.customerPhone
      ),
      Product.find(
        { _id: { $in: productIds }, tenantId: payload.tenantId },
        { _id: 1, discountedPrice: 1, originalPrice: 1, stock: 1, title: 1, hasVariants: 1, variants: 1 }
      ).lean(),
      LandingPage.find(
        { _id: { $in: productIds }, tenantId: payload.tenantId, isPublished: true },
        { _id: 1, title: 1, customPrice: 1, productId: 1, insideDhakaShipping: 1, outsideDhakaShipping: 1 }
      ).lean(),
      Theme.findOne({ tenantId: payload.tenantId })
        .select('shippingZones defaultShippingCost postOfficeDelivery')
        .lean(),
    ]);

    if (isBlockedPhone) {
      throw new CustomError(
        403,
        'Sorry, this phone number has been restricted from placing orders on this store.'
      );
    }

    // Build a map of productId → DB product doc
    const productMap = new Map<string, any>(
      dbProducts.map((p: any) => [p._id.toString(), p])
    );
    const landingPageMap = new Map<string, any>(
      dbLandingPages.map((lp: any) => [lp._id.toString(), lp])
    );
    let isLandingPageOrder = (payload.note || '').startsWith('Landing Page:');

    // Override each item's price with the real DB value and reject unknown or out-of-stock products
    for (const item of payload.items as any[]) {
      const dbProduct = productMap.get(item.productId.toString());
      if (!dbProduct) {
        const lp = landingPageMap.get(item.productId.toString());
        if (lp) {
          isLandingPageOrder = true;
          item.title = lp.title || item.title;
          item.price = Number(lp.customPrice ?? 0);
          continue;
        }
        console.error('DEBUG priceMap keys:', Array.from(productMap.keys()));
        console.error('DEBUG item.productId:', item.productId, typeof item.productId);
        console.error('DEBUG payload.tenantId:', payload.tenantId);
        throw new Error(`Product not found or does not belong to this tenant: ${item.productId}`);
      }

      // Check variant stock if product has variants
      if (dbProduct.hasVariants && Array.isArray(dbProduct.variants) && dbProduct.variants.length > 0) {
        let matchedVariant: any = null;
        if (item.variantId) {
          matchedVariant = dbProduct.variants.find((v: any) => v._id?.toString() === item.variantId?.toString());
        }
        if (!matchedVariant && (item.color || item.size)) {
          matchedVariant = dbProduct.variants.find((v: any) => 
            (!item.color || (v.color || '').toLowerCase() === item.color.toLowerCase()) &&
            (!item.size || (v.size || '').toLowerCase() === item.size.toLowerCase())
          );
        }

        if (matchedVariant) {
          item.variantId = matchedVariant._id?.toString();
          item.color = matchedVariant.color || item.color;
          item.size = matchedVariant.size || item.size;

          if (typeof matchedVariant.stock === 'number' && matchedVariant.stock < item.quantity) {
            const optLabel = [matchedVariant.color, matchedVariant.size].filter(Boolean).join(' / ');
            throw new Error(`Selected option (${optLabel}) is out of stock for ${dbProduct.title}`);
          }
        }
      }

      if (typeof dbProduct.stock === 'number' && dbProduct.stock < item.quantity) {
        throw new Error(`Product out of stock: ${dbProduct.title || item.productId}`);
      }

      item.price = dbProduct.discountedPrice ?? dbProduct.originalPrice; // overwrite client-supplied price
    }

    // ── Step 2: Recompute subTotal from now-trusted item prices ──────────────────
    const trustedSubTotal = payload.items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    );

    // ── Step 3: Recalculate shipping from Courier (for landing pages) or Theme ────
    let trustedShippingCharge: number;
    if (isLandingPageOrder) {
      const courier = await Courier.findOne({ tenantId: payload.tenantId })
        .select('insideDhaka outsideDhaka')
        .lean();
      const isInside = (payload.note || '').includes('ঢাকার ভেতরে');
      trustedShippingCharge = isInside
        ? Number(courier?.insideDhaka ?? 60)
        : Number(courier?.outsideDhaka ?? 120);
    } else if (
      payload.deliveryMethod === 'post_office' &&
      theme?.postOfficeDelivery?.enabled
    ) {
      trustedShippingCharge = Math.max(
        0,
        Math.round(Number(theme.postOfficeDelivery.cost ?? 60))
      );
      payload.deliveryMethod = 'post_office';
      const cleanPostOffice =
        typeof payload.postOfficeName === 'string'
          ? payload.postOfficeName.trim().slice(0, 120)
          : '';
      if (cleanPostOffice) {
        payload.postOfficeName = cleanPostOffice;
      } else {
        delete payload.postOfficeName;
      }
    } else {
      payload.deliveryMethod = 'standard';
      delete payload.postOfficeName;
      const addressParts = (payload.shippingAddress || '').split(',').map((p: string) => p.trim());
      const district = addressParts[addressParts.length - 2] || '';
      const division = addressParts[addressParts.length - 1] || '';
      const zones = theme?.shippingZones || [];
      const defaultCost = theme?.defaultShippingCost ?? 120;
      trustedShippingCharge = computeShipping(
        division,
        district,
        zones as any[],
        defaultCost
      ).cost;
    }

    // ── Step 4: Validate & apply optional coupon on server-trusted totals ───────
    let finalDiscount = 0;
    let finalShippingCharge = trustedShippingCharge;

    if (payload.couponCode && String(payload.couponCode).trim()) {
      const couponRes = await CouponService.validateCouponForOrder({
        tenantId: String(payload.tenantId),
        code: String(payload.couponCode),
        items: payload.items as any[],
        customerPhone: payload.customerPhone,
        shippingCharge: trustedShippingCharge,
      });

      finalDiscount = couponRes.discountAmount;
      if (couponRes.waivedShipping) {
        finalShippingCharge = 0;
      }
      payload.couponId = couponRes.couponId as any;
      payload.couponCode = couponRes.code;
      couponReservation = {
        couponId: couponRes.couponId,
        couponCode: couponRes.code,
        appliedDiscount: couponRes.waivedShipping
          ? trustedShippingCharge
          : couponRes.discountAmount,
      };
    }

    // ── Step 5: Override ALL money fields — client values are fully ignored ──────
    payload.subTotal = Math.round(trustedSubTotal);
    payload.discount = finalDiscount;
    payload.shippingCharge = finalShippingCharge;
    const netProductTotal = Math.max(0, Math.round(trustedSubTotal) - finalDiscount);
    payload.totalPrice = payload.isDeliveryChargePaid
      ? netProductTotal
      : Math.round(netProductTotal + finalShippingCharge);
    payload.orderSourceType = 'storefront';
    payload.orderSource = 'Website';
  } catch (err) {
    // SECURITY: Do NOT fall through — if price/coupon verification fails, reject the order entirely
    // to prevent client-manipulated prices from being saved.
    if (err instanceof CustomError) {
      throw err;
    }
    throw new CustomError(400, `Order rejected: could not verify product prices. Please try again. (${(err as Error).message})`);
  }
  // ─────────────────────────────────────────────────────────────────────────────

  payload.orderId = await generateUniqueOrderId();

  const result = await Order.create(payload);

  if (payload.couponId && payload.couponCode) {
    try {
      const initialCouponStatus =
        payload.paymentStatus === 'paid' ? 'completed' : 'pending';
      await CouponService.reserveCouponForOrder({
        tenantId: String(payload.tenantId),
        couponId: String(payload.couponId),
        couponCode: String(payload.couponCode),
        orderId: String(result._id),
        orderNumber: result.orderId,
        customerPhone: payload.customerPhone,
        appliedDiscount: couponReservation?.appliedDiscount ?? (payload.discount || 0),
        initialStatus: initialCouponStatus,
      });
    } catch (couponErr) {
      await Order.deleteOne({ _id: result._id }).catch(() => {});
      throw couponErr;
    }
  }

  // Emit real-time order event immediately
  try {
    const io = getIO();
    io.to(`tenant_${payload.tenantId}`).emit('new_order', result);
  } catch (error) {
    console.error('Socket emit error for new_order:', error);
  }

  // Non-critical post-order tasks (customer upsert, notification/FCM, offline SMS, CAPI) run in background
  setImmediate(async () => {
    try {
      const existingCustomer = await Customer.findOne({
        phone: payload.customerPhone,
        tenantId: payload.tenantId,
      }).select('_id').lean();

      if (existingCustomer) {
        await Customer.updateOne(
          { _id: existingCustomer._id },
          {
            $inc: { totalOrders: 1, totalSpent: payload.totalPrice },
            $set: {
              name: payload.customerName,
              ...(payload.shippingAddress ? { address: payload.shippingAddress } : {}),
            },
          }
        );
      } else {
        await Customer.create({
          name: payload.customerName,
          phone: payload.customerPhone,
          ...(payload.shippingAddress ? { address: payload.shippingAddress } : {}),
          tenantId: payload.tenantId,
          totalOrders: 1,
          totalSpent: payload.totalPrice,
        });
      }
      await removeConvertedCheckoutLead(payload.tenantId, payload.customerPhone);
    } catch (error) {
      console.error('Error tracking customer details:', error);
    }

    try {
      const tenantAdmin = await User.findOne({ tenantId: payload.tenantId, role: 'tenant_admin' }).select('_id').lean();
      if (tenantAdmin) {
        await notificationService.createNotification(
          tenantAdmin._id,
          'NEW_ORDER',
          'New Order Received',
          `Order from ${payload.customerName} for ${payload.totalPrice} BDT`,
          result._id,
          payload.tenantId
        );
      }

      SmsService.notifyOfflineMerchantOnNewOrder({
        tenantId: String(payload.tenantId),
        orderId: String(result._id),
        customerName: payload.customerName,
        totalPrice: Number(payload.totalPrice || 0),
        tenantAdminId: tenantAdmin?._id ? String(tenantAdmin._id) : null,
      }).catch((err) => console.error('[SMS] Offline order alert error:', err));
    } catch (error) {
      console.error('Background order notification error:', error);
    }

    try {
      TenantCapiService.trackTenantOrderPurchase(result, (payload as any).trackingContext).catch((err) => {
        console.error('[TenantCAPI] Order purchase tracking error:', err);
      });
    } catch {}
  });

  return result;
};

const createManualOrder = async (
  payload: Partial<IOrder>,
  tenantId: string,
  userId: string
): Promise<IOrder> => {
  if (!tenantId) {
    throw new CustomError(401, 'Unauthorized: Tenant context missing');
  }

  // Verify active subscription
  const activeSubscription = await Subscription.findOne({ tenantId, status: 'active' }).select('_id').lean();
  if (!activeSubscription) {
    throw new CustomError(403, 'No active subscription found. Please subscribe or renew your plan to create orders.');
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new CustomError(400, 'Please select at least one product for the manual order.');
  }

  const cleanPhone = normalizeBDPhone(payload.customerPhone || '');
  if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
    throw new CustomError(400, 'Please provide a valid 11-digit Bangladeshi phone number (e.g. 01712345678).');
  }

  const productIds = Array.from(new Set(payload.items.map((item: any) => String(item.productId))));
  const dbProducts = await Product.find(
    { _id: { $in: productIds }, tenantId },
    {
      _id: 1,
      discountedPrice: 1,
      originalPrice: 1,
      stock: 1,
      title: 1,
      status: 1,
      images: 1,
      hasVariants: 1,
      variants: 1,
    }
  );

  const productMap = new Map<string, any>(
    dbProducts.map((p: any) => [p._id.toString(), p])
  );

  // Track cumulative requested quantities per product and per variant to prevent split-item stock bypass
  const requestedProductQty = new Map<string, number>();
  const requestedVariantQty = new Map<string, number>();

  const normalizedItems: any[] = [];

  for (const rawItem of payload.items as any[]) {
    const pid = String(rawItem.productId);
    const dbProduct = productMap.get(pid);

    if (!dbProduct) {
      throw new CustomError(400, 'One or more selected products do not exist in your store.');
    }

    if (dbProduct.status && dbProduct.status !== 'ACTIVE') {
      throw new CustomError(400, `Product "${dbProduct.title}" is currently ${dbProduct.status.toLowerCase()} and cannot be ordered.`);
    }

    const qty = Math.max(1, Math.floor(Number(rawItem.quantity) || 1));
    const totalProdQty = (requestedProductQty.get(pid) || 0) + qty;
    requestedProductQty.set(pid, totalProdQty);

    if (typeof dbProduct.stock === 'number' && dbProduct.stock < totalProdQty) {
      throw new CustomError(
        400,
        `Insufficient stock for "${dbProduct.title}". Available: ${dbProduct.stock}, Requested: ${totalProdQty}`
      );
    }

    let variantId: string | undefined = undefined;
    let color: string | undefined = rawItem.color?.trim() || undefined;
    let size: string | undefined = rawItem.size?.trim() || undefined;

    if (dbProduct.hasVariants && Array.isArray(dbProduct.variants) && dbProduct.variants.length > 0) {
      let matchedVariant: any = null;
      if (rawItem.variantId) {
        matchedVariant = dbProduct.variants.find(
          (v: any) => v._id?.toString() === String(rawItem.variantId)
        );
      }
      if (!matchedVariant && (color || size)) {
        matchedVariant = dbProduct.variants.find(
          (v: any) =>
            (!color || (v.color || '').toLowerCase() === color.toLowerCase()) &&
            (!size || (v.size || '').toLowerCase() === size.toLowerCase())
        );
      }

      if (!matchedVariant) {
        throw new CustomError(
          400,
          `Please select a valid variant (color/size) for "${dbProduct.title}".`
        );
      }

      variantId = matchedVariant._id?.toString();
      color = matchedVariant.color || color;
      size = matchedVariant.size || size;

      const vKey = `${pid}_${variantId || `${color || ''}_${size || ''}`}`;
      const totalVarQty = (requestedVariantQty.get(vKey) || 0) + qty;
      requestedVariantQty.set(vKey, totalVarQty);

      if (typeof matchedVariant.stock === 'number' && matchedVariant.stock < totalVarQty) {
        const optLabel = [matchedVariant.color, matchedVariant.size].filter(Boolean).join(' / ');
        throw new CustomError(
          400,
          `Variant (${optLabel}) of "${dbProduct.title}" has insufficient stock. Available: ${matchedVariant.stock}, Requested: ${totalVarQty}`
        );
      }
    }

    const unitPrice = dbProduct.discountedPrice ?? dbProduct.originalPrice ?? 0;
    const itemImage =
      rawItem.image ||
      dbProduct.images?.[0]?.secure_url ||
      '';

    // Merge identical product + variant lines cleanly
    const existingLineIndex = normalizedItems.findIndex(
      (line) =>
        line.productId === pid &&
        (line.variantId || '') === (variantId || '') &&
        (line.color || '') === (color || '') &&
        (line.size || '') === (size || '')
    );

    if (existingLineIndex >= 0) {
      normalizedItems[existingLineIndex].quantity += qty;
    } else {
      normalizedItems.push({
        productId: pid,
        ...(variantId ? { variantId } : {}),
        ...(color ? { color } : {}),
        ...(size ? { size } : {}),
        title: dbProduct.title,
        price: unitPrice,
        quantity: qty,
        image: itemImage,
      });
    }
  }

  const trustedSubTotal = Math.round(
    normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  // Calculate shipping charge from merchant's shipping zones or explicit merchant input
  const addressParts = (payload.shippingAddress || '').split(',').map((p: string) => p.trim());
  const district = addressParts[addressParts.length - 2] || '';
  const division = addressParts[addressParts.length - 1] || '';

  const theme = await Theme.findOne({ tenantId }).select('shippingZones defaultShippingCost').lean();
  const zones = theme?.shippingZones || [];
  const defaultCost = theme?.defaultShippingCost ?? 120;
  const { cost: zoneShippingCharge } = computeShipping(
    division,
    district,
    zones as any[],
    defaultCost
  );

  const finalShippingCharge =
    typeof payload.shippingCharge === 'number' && !isNaN(payload.shippingCharge) && payload.shippingCharge >= 0
      ? Math.round(payload.shippingCharge)
      : zoneShippingCharge;

  const safeDiscount = Math.min(
    trustedSubTotal,
    Math.max(0, Math.round(Number(payload.discount) || 0))
  );

  const isDeliveryChargePaid = Boolean(payload.isDeliveryChargePaid);
  const netProductAmount = Math.max(0, trustedSubTotal - safeDiscount);
  const finalTotalPrice = isDeliveryChargePaid
    ? netProductAmount
    : netProductAmount + finalShippingCharge;

  const newOrderId = await generateUniqueOrderId();

  const orderDoc = await Order.create({
    orderId: newOrderId,
    customerName: (payload.customerName || '').trim(),
    customerPhone: cleanPhone,
    ...(payload.customerEmail ? { customerEmail: payload.customerEmail.trim() } : {}),
    shippingAddress: (payload.shippingAddress || '').trim(),
    ...(payload.note ? { note: payload.note.trim() } : {}),
    items: normalizedItems,
    tenantId,
    subTotal: trustedSubTotal,
    discount: safeDiscount,
    shippingCharge: finalShippingCharge,
    totalPrice: finalTotalPrice,
    isDeliveryChargePaid,
    paymentStatus: payload.paymentStatus === 'paid' ? 'paid' : 'unpaid',
    status: 'pending',
    orderSourceType: 'manual',
    orderSource: payload.orderSource || 'Other',
    createdBy: userId,
  } as any);

  // Reuse existing customer record or create a new one scoped strictly to this tenant
  try {
    const existingCustomer = await Customer.findOne({
      phone: cleanPhone,
      tenantId,
    });

    if (existingCustomer) {
      const updateCustomerFields: Record<string, any> = {
        name: (payload.customerName || '').trim(),
        address: (payload.shippingAddress || '').trim(),
      };
      if (payload.customerEmail && payload.customerEmail.trim()) {
        updateCustomerFields.email = payload.customerEmail.trim();
      }
      await Customer.findByIdAndUpdate(existingCustomer._id, {
        $inc: { totalOrders: 1, totalSpent: finalTotalPrice },
        $set: updateCustomerFields,
      });
    } else {
      await Customer.create({
        name: (payload.customerName || '').trim(),
        phone: cleanPhone,
        address: (payload.shippingAddress || '').trim(),
        ...(payload.customerEmail?.trim() ? { email: payload.customerEmail.trim() } : {}),
        tenantId: tenantId as any,
        totalOrders: 1,
        totalSpent: finalTotalPrice,
      });
    }
    await removeConvertedCheckoutLead(tenantId, cleanPhone || payload.customerPhone);
  } catch (error) {
    console.error('Error upserting customer on manual order:', error);
  }

  return orderDoc;
};

const getOrdersByTenant = async (tenantId: string, query: any = {}) => {
  const { page, limit, skip } = paginationHelper(query.page, query.limit);
  
  const filter: any = { tenantId };
  
  if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }

  if (query.orderSourceType && query.orderSourceType !== 'all') {
    if (query.orderSourceType === 'manual') {
      filter.orderSourceType = 'manual';
    } else if (query.orderSourceType === 'storefront') {
      filter.orderSourceType = { $in: ['storefront', null, undefined] };
    }
  }

  if (query.orderSource && query.orderSource !== 'all') {
    filter.orderSource = query.orderSource;
  }
  
  if (query.search) {
    // Optionally strip leading '#' from the search term if users search like "#123456"
    const searchTerm = query.search.replace(/^#/, '').trim();
    if (searchTerm) {
      filter.$or = [
        { orderId: { $regex: searchTerm, $options: 'i' } },
        { customerName: { $regex: searchTerm, $options: 'i' } },
        { customerPhone: { $regex: searchTerm, $options: 'i' } },
        { orderSource: { $regex: searchTerm, $options: 'i' } },
      ];
    }
  }

  const tenantObjId = Types.ObjectId.isValid(tenantId) ? new Types.ObjectId(tenantId) : tenantId;
  const [data, total, statusStats] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
    Order.aggregate([
      { $match: { tenantId: tenantObjId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const statusMap = new Map<string, number>();
  let allOrdersCount = 0;
  for (const row of statusStats) {
    const cnt = Number(row.count || 0);
    allOrdersCount += cnt;
    if (row._id) statusMap.set(String(row._id), cnt);
  }

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      stats: {
        total: allOrdersCount,
        pending: statusMap.get('pending') || 0,
        confirmed: (statusMap.get('confirmed') || 0) + (statusMap.get('shipped') || 0),
        delivered: statusMap.get('delivered') || 0,
      },
    }
  };
};

const updateOrder = async (id: string, payload: Partial<IOrder>, tenantId: string) => {
  const order = await Order.findOne({ _id: id, tenantId });
  if (!order) return null;

  // Prevent manual status updates if the order is managed by a courier
  if (payload.status && payload.status !== order.status && order.consignmentId) {
    throw new CustomError(400, 'Status cannot be changed manually after the order has been forwarded to a courier.');
  }

  // Prevent reverting any non-pending order back to pending
  if (payload.status === 'pending' && order.status !== 'pending') {
    throw new CustomError(400, 'Order status cannot be reverted back to pending once changed.');
  }

  const oldStatus = order.status;
  const newStatus = payload.status || oldStatus;
  
  const isOldCompleted = ['confirmed', 'shipped', 'delivered'].includes(oldStatus);
  const isNewCompleted = ['confirmed', 'shipped', 'delivered'].includes(newStatus);
  
  // Check if items are being modified
  const itemsChanged = !!payload.items;

  // Pre-validate stock availability before deducting stock (when confirming an unconfirmed order or modifying items)
  if (isNewCompleted && (!isOldCompleted || itemsChanged)) {
    const targetItems = (payload.items || order.items) as any[];
    const productIds = Array.from(new Set(targetItems.map((it: any) => String(it.productId))));
    const dbProducts = await Product.find({ _id: { $in: productIds }, tenantId });
    const productMap = new Map<string, any>(dbProducts.map((p: any) => [p._id.toString(), p]));

    // Calculate old quantities per product/variant if order was already completed (so we account for stock that will be reverted)
    const oldProdQtyMap = new Map<string, number>();
    const oldVarQtyMap = new Map<string, number>();
    if (isOldCompleted) {
      for (const oldItem of order.items) {
        const pid = String(oldItem.productId);
        oldProdQtyMap.set(pid, (oldProdQtyMap.get(pid) || 0) + oldItem.quantity);
        if (oldItem.variantId || oldItem.color || oldItem.size) {
          const vKey = `${pid}_${oldItem.variantId || `${oldItem.color || ''}_${oldItem.size || ''}`}`;
          oldVarQtyMap.set(vKey, (oldVarQtyMap.get(vKey) || 0) + oldItem.quantity);
        }
      }
    }

    for (const item of targetItems) {
      const pid = String(item.productId);
      const dbProduct = productMap.get(pid);
      if (!dbProduct) {
        throw new CustomError(400, `Product "${item.title || pid}" no longer exists in your store.`);
      }

      const availableProdStock = (dbProduct.stock ?? 0) + (oldProdQtyMap.get(pid) || 0);
      if (availableProdStock < item.quantity) {
        throw new CustomError(
          400,
          `Cannot confirm order: "${dbProduct.title}" is out of stock (Available: ${availableProdStock}, Required: ${item.quantity}).`
        );
      }

      if (dbProduct.hasVariants && Array.isArray(dbProduct.variants) && dbProduct.variants.length > 0) {
        let matchedVariant: any = null;
        if (item.variantId) {
          matchedVariant = dbProduct.variants.find((v: any) => v._id?.toString() === String(item.variantId));
        }
        if (!matchedVariant && (item.color || item.size)) {
          matchedVariant = dbProduct.variants.find(
            (v: any) =>
              (!item.color || (v.color || '').toLowerCase() === item.color.toLowerCase()) &&
              (!item.size || (v.size || '').toLowerCase() === item.size.toLowerCase())
          );
        }
        if (matchedVariant) {
          const vKey = `${pid}_${matchedVariant._id?.toString() || `${item.color || ''}_${item.size || ''}`}`;
          const availableVarStock = (matchedVariant.stock ?? 0) + (oldVarQtyMap.get(vKey) || 0);
          if (availableVarStock < item.quantity) {
            const optLabel = [matchedVariant.color, matchedVariant.size].filter(Boolean).join(' / ');
            throw new CustomError(
              400,
              `Cannot confirm order: "${dbProduct.title}" (${optLabel}) is out of stock (Available: ${availableVarStock}, Required: ${item.quantity}).`
            );
          }
        }
      }
    }
  }

  // 1. Revert old stock in parallel if the order was completed AND (it is now cancelled/pending OR the items are changing)
  if (isOldCompleted && (!isNewCompleted || itemsChanged)) {
    try {
      await Promise.all(
        order.items.map(async (item) => {
          let updateRes: any = null;
          if (item.variantId) {
            updateRes = await Product.updateOne(
              { _id: item.productId, 'variants._id': item.variantId } as any,
              { $inc: { 'variants.$.stock': item.quantity, stock: item.quantity, salesCount: -item.quantity } } as any
            );
          } else if (item.color || item.size) {
            const varQuery: any = { _id: item.productId };
            if (item.color) varQuery['variants.color'] = item.color;
            if (item.size) varQuery['variants.size'] = item.size;
            updateRes = await Product.updateOne(
              varQuery,
              { $inc: { 'variants.$.stock': item.quantity, stock: item.quantity, salesCount: -item.quantity } } as any
            );
          }

          if (!updateRes || updateRes.matchedCount === 0) {
            await Product.updateOne(
              { _id: item.productId },
              { $inc: { salesCount: -item.quantity, stock: item.quantity } }
            );
          }
        })
      );
      const revertedIds = Array.from(
        new Set(order.items.map((i: any) => i?.productId).filter(Boolean).map(String))
      );
      if (revertedIds.length > 0) {
        setImmediate(async () => {
          try {
            const freshProducts = await Product.find({ _id: { $in: revertedIds }, tenantId })
              .select('_id slug stock salesCount variants')
              .lean();
            await CacheInvalidation.syncProductStockInCache(String(tenantId), freshProducts as any[]);
            await CacheInvalidation.invalidateProductListings(String(tenantId));
          } catch (syncErr) {
            console.error('Cache sync error after stock revert:', syncErr);
          }
        });
      }
    } catch (e) {
      console.error("Error reverting product counts:", e);
    }
  }

  if (newStatus === 'confirmed' && oldStatus !== 'confirmed') {
    payload.confirmedAt = new Date();
  }

  if (payload.deliveryMethod === 'standard') {
    payload.postOfficeName = '';
  } else if (typeof payload.postOfficeName === 'string') {
    payload.postOfficeName = payload.postOfficeName.trim().slice(0, 120);
  }

  // Perform the update
  const result = await Order.findOneAndUpdate({ _id: id, tenantId }, payload, { returnDocument: 'after' });

  if (result && result.couponId) {
    try {
      await CouponService.syncOrderCouponLifecycle({
        orderId: String(result._id),
        tenantId,
        newOrderStatus: result.status,
        newPaymentStatus: result.paymentStatus,
      });
    } catch (couponSyncErr) {
      console.error('Error syncing coupon lifecycle on order update:', couponSyncErr);
    }
  }

  // 2. Apply new stock in parallel if the order is now completed AND (it was previously not completed OR the items changed)
  if (result && isNewCompleted && (!isOldCompleted || itemsChanged)) {
    try {
      const deductedProductIds = new Set<string>();
      await Promise.all(
        result.items.map(async (item) => {
          let updateRes: any = null;
          if (item.variantId) {
            updateRes = await Product.updateOne(
              { _id: item.productId, 'variants._id': item.variantId } as any,
              { $inc: { 'variants.$.stock': -item.quantity, stock: -item.quantity, salesCount: item.quantity } } as any
            );
          } else if (item.color || item.size) {
            const varQuery: any = { _id: item.productId };
            if (item.color) varQuery['variants.color'] = item.color;
            if (item.size) varQuery['variants.size'] = item.size;
            updateRes = await Product.updateOne(
              varQuery,
              { $inc: { 'variants.$.stock': -item.quantity, stock: -item.quantity, salesCount: item.quantity } } as any
            );
          }

          if (!updateRes || updateRes.matchedCount === 0) {
            await Product.updateOne(
              { _id: item.productId },
              { $inc: { salesCount: item.quantity, stock: -item.quantity } }
            );
          }

          if (item.productId) {
            deductedProductIds.add(String(item.productId));
          }
        })
      );

      // Sync deducted stock directly into Redis product detail cache (0 extra storefront DB hits)
      // and notify merchant in background if stock dropped below 2 (0 or 1 remaining)
      if (deductedProductIds.size > 0) {
        const orderRef = String(result._id).slice(-6).toUpperCase();
        const pidList = Array.from(deductedProductIds);
        setImmediate(async () => {
          try {
            const [freshProducts, tenantAdmin] = await Promise.all([
              Product.find({
                _id: { $in: pidList },
                tenantId,
              })
                .select('_id title slug sku stock salesCount variants')
                .lean(),
              User.findOne({ tenantId, role: 'tenant_admin' }).select('_id').lean(),
            ]);

            if (freshProducts.length > 0) {
              await CacheInvalidation.syncProductStockInCache(String(tenantId), freshProducts as any[]);
              if (freshProducts.some((p: any) => Number(p.stock ?? 0) <= 0)) {
                await CacheInvalidation.invalidateProductListings(String(tenantId));
              }
            }

            const lowStockProducts = freshProducts.filter((p: any) => Number(p.stock ?? 0) < 2);

            if (tenantAdmin && lowStockProducts.length > 0) {
              await Promise.all(
                lowStockProducts.map((prod: any) => {
                  const remainingStock = Math.max(0, Number(prod.stock || 0));
                  const skuInfo = prod.sku ? ` (SKU: ${prod.sku})` : '';
                  const title = remainingStock === 0 ? 'Out of Stock Alert' : 'Low Stock Alert';
                  const message =
                    remainingStock === 0
                      ? `${prod.title}${skuInfo} is now out of stock (0 left) after confirming Order #${orderRef}.`
                      : `${prod.title}${skuInfo} is running low — only ${remainingStock} left in stock after confirming Order #${orderRef}.`;

                  return notificationService.createNotification(
                    tenantAdmin._id,
                    'LOW_STOCK',
                    title,
                    message,
                    prod._id,
                    tenantId
                  );
                })
              );
            }
          } catch (notifyErr) {
            console.error('Failed to create low stock notification:', notifyErr);
          }
        });
      }
    } catch (e) {
      console.error("Error updating product counts:", e);
    }
  }

  return result;
};

const deleteOrder = async (id: string, tenantId: string) => {
  const order = await Order.findOne({ _id: id, tenantId });
  if (!order) {
    throw new CustomError(404, 'Order not found');
  }
  if (order.status !== 'pending') {
    throw new CustomError(400, 'Only pending orders can be deleted.');
  }
  const result = await Order.findOneAndDelete({ _id: id, tenantId });
  if (result && order.couponId) {
    try {
      await CouponService.releaseCouponOnOrderDelete(String(order._id), tenantId);
    } catch (couponErr) {
      console.error('Error releasing coupon on order delete:', couponErr);
    }
  }
  return result;
};

const getOrderById = async (id: string, tenantId?: string) => {
  const cleanId = id.replace(/^#/, '');
  
  let query: any = { orderId: cleanId };
  if (tenantId) query.tenantId = tenantId;
  
  const result = await Order.findOne(query);
  return result;
};

export const OrderService = {
  createOrder,
  createManualOrder,
  getOrdersByTenant,
  updateOrder,
  deleteOrder,
  getOrderById,
};
