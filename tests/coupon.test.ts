import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import mongoose, { Types } from 'mongoose';
import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { Coupon, CouponRedemption } from '../src/modules/coupon/coupon.model';
import { CouponService } from '../src/modules/coupon/coupon.service';
import { Product } from '../src/modules/product/product.model';
import { Order } from '../src/modules/order/order.model';
import { OrderService } from '../src/modules/order/order.service';
import { Tenant } from '../src/modules/tenant/tenant.model';

const tenantA = new Types.ObjectId();
const tenantB = new Types.ObjectId();
const userA = new Types.ObjectId();
const categoryA = new Types.ObjectId();
let productA: any;

before(async () => {
  const uri = process.env.DATABASE_URL || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/masheco_test';
  await mongoose.connect(uri);

  await Tenant.create({
    _id: tenantA,
    name: 'Test Store A',
    slug: `test-coupon-a-${Date.now()}`,
    ownerId: userA,
    status: 'active',
  });

  productA = await Product.create({
    title: 'Test Earbuds',
    slug: `test-earbuds-${Date.now()}`,
    originalPrice: 1500,
    discountedPrice: 1000,
    saveAmount: 500,
    categoryId: categoryA,
    tenantId: tenantA,
    stock: 100,
    status: 'ACTIVE',
  });
});

after(async () => {
  await Promise.all([
    CouponRedemption.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Coupon.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Order.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Product.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Tenant.deleteMany({ _id: { $in: [tenantA, tenantB] } }),
  ]);
  await mongoose.disconnect();
});

test('1-6. Coupon creation, 20-slot limit, edit, inactive/expired counting, delete rules', async () => {
  const now = Date.now();
  const future = new Date(now + 7 * 86400000);
  const pastStart = new Date(now - 10 * 86400000);
  const pastEnd = new Date(now - 1 * 86400000);

  // 1. Percentage coupon
  const pct = await CouponService.createCoupon(String(tenantA), String(userA), {
    code: 'PCT10',
    name: '10% Off',
    discountType: 'percentage',
    discountValue: 10,
    maxDiscountAmount: 150,
    minOrderAmount: 500,
    usageLimit: 5,
    perCustomerLimit: 1,
    startDate: new Date(now - 3600000),
    expiryDate: future,
    isActive: true,
  });
  assert.equal(pct.code, 'PCT10');
  assert.equal(pct.computedStatus, 'ACTIVE');

  // 2. Fixed coupon
  const fix = await CouponService.createCoupon(String(tenantA), String(userA), {
    code: 'FIX100',
    name: '100 Off',
    discountType: 'fixed',
    discountValue: 100,
    minOrderAmount: 500,
    usageLimit: 2,
    perCustomerLimit: 1,
    startDate: new Date(now - 3600000),
    expiryDate: future,
    isActive: true,
  });
  assert.equal(fix.code, 'FIX100');

  // 3. Create 18 more (including inactive and expired) -> total 20
  for (let i = 3; i <= 20; i++) {
    const isExpired = i === 19;
    const isInactive = i === 20;
    await CouponService.createCoupon(String(tenantA), String(userA), {
      code: `SLOT${i}`,
      name: `Slot ${i}`,
      discountType: 'fixed',
      discountValue: 50,
      minOrderAmount: 0,
      usageLimit: 10,
      perCustomerLimit: 1,
      startDate: isExpired ? pastStart : new Date(now - 3600000),
      expiryDate: isExpired ? pastEnd : future,
      isActive: !isInactive,
    });
  }

  // 21st coupon must be rejected (even though #19 is expired and #20 is inactive)
  await assert.rejects(
    () =>
      CouponService.createCoupon(String(tenantA), String(userA), {
        code: 'SLOT21',
        name: 'Slot 21',
        discountType: 'fixed',
        discountValue: 50,
        minOrderAmount: 0,
        usageLimit: 10,
        startDate: new Date(now - 3600000),
        expiryDate: future,
        isActive: true,
      }),
    /Maximum coupon limit \(20\) reached/
  );

  // Editing existing coupon must NOT consume another slot
  const edited = await CouponService.updateCoupon(String(pct._id), String(tenantA), {
    name: '10% Off Updated',
  });
  assert.equal(edited.name, '10% Off Updated');

  // Deleting an unused coupon frees a slot
  await CouponService.deleteCoupon(String((await Coupon.findOne({ tenantId: tenantA, code: 'SLOT18' }))!._id), String(tenantA));
  const slot18New = await CouponService.createCoupon(String(tenantA), String(userA), {
    code: 'SLOT18_NEW',
    name: 'Reused Slot',
    discountType: 'fixed',
    discountValue: 50,
    minOrderAmount: 0,
    usageLimit: 10,
    startDate: new Date(now - 3600000),
    expiryDate: future,
    isActive: true,
  });
  assert.equal(slot18New.code, 'SLOT18_NEW');
});

test('7-12. Validation rules: inactive, scheduled, minOrderAmount, maxDiscount cap', async () => {
  const now = Date.now();
  const future = new Date(now + 7 * 86400000);

  // Inactive (#20)
  await assert.rejects(
    () =>
      CouponService.validateCouponForOrder({
        tenantId: String(tenantA),
        code: 'SLOT20',
        items: [{ productId: String(productA._id), quantity: 1 }],
      }),
    /not active/
  );

  // Expired (#19)
  await assert.rejects(
    () =>
      CouponService.validateCouponForOrder({
        tenantId: String(tenantA),
        code: 'SLOT19',
        items: [{ productId: String(productA._id), quantity: 1 }],
      }),
    /expired/
  );

  // Scheduled
  await Coupon.updateOne(
    { tenantId: tenantA, code: 'SLOT3' },
    { $set: { startDate: new Date(now + 3600000), expiryDate: future } }
  );
  await assert.rejects(
    () =>
      CouponService.validateCouponForOrder({
        tenantId: String(tenantA),
        code: 'SLOT3',
        items: [{ productId: String(productA._id), quantity: 1 }],
      }),
    /not available yet/
  );

  // Min order amount (PCT10 requires 500; let's test with a temporary 2000 minOrderAmount on SLOT4)
  await Coupon.updateOne({ tenantId: tenantA, code: 'SLOT4' }, { $set: { minOrderAmount: 2500 } });
  await assert.rejects(
    () =>
      CouponService.validateCouponForOrder({
        tenantId: String(tenantA),
        code: 'SLOT4',
        items: [{ productId: String(productA._id), quantity: 1 }],
      }),
    /Minimum order amount/
  );

  // Max discount cap: PCT10 on 2 items (2 * 1000 = 2000, 10% = 200, capped at 150)
  const valRes = await CouponService.validateCouponForOrder({
    tenantId: String(tenantA),
    code: 'PCT10',
    items: [{ productId: String(productA._id), quantity: 2 }],
  });
  assert.equal(valRes.subTotal, 2000);
  assert.equal(valRes.discountAmount, 150);
});

test('13-16. Concurrency safety, per-customer limit, order lifecycle, cross-tenant isolation, pagination', async () => {
  // FIX100 has usageLimit = 2. Fire 5 simultaneous reservations!
  const orderIds = Array.from({ length: 5 }, () => new Types.ObjectId());
  const fixCoupon = await Coupon.findOne({ tenantId: tenantA, code: 'FIX100' });
  assert.ok(fixCoupon);

  const results = await Promise.allSettled(
    orderIds.map((oid, idx) =>
      CouponService.reserveCouponForOrder({
        tenantId: String(tenantA),
        couponId: String(fixCoupon._id),
        couponCode: 'FIX100',
        orderId: String(oid),
        orderNumber: `90000${idx}`,
        customerPhone: `0171100000${idx}`,
        appliedDiscount: 100,
        initialStatus: 'pending',
      })
    )
  );

  const succeeded = results.filter((r) => r.status === 'fulfilled');
  const failed = results.filter((r) => r.status === 'rejected');
  assert.equal(succeeded.length, 2, 'Only 2 concurrent reservations should succeed for usageLimit=2');
  assert.equal(failed.length, 3, 'Remaining 3 concurrent reservations must be rejected');

  // Exhausted check
  await assert.rejects(
    () =>
      CouponService.validateCouponForOrder({
        tenantId: String(tenantA),
        code: 'FIX100',
        items: [{ productId: String(productA._id), quantity: 1 }],
      }),
    /usage limit has been reached/
  );

  // Order lifecycle: confirm first, cancel second
  const firstRedemption = await CouponRedemption.findOne({ couponId: fixCoupon._id, status: 'pending' });
  assert.ok(firstRedemption);
  await CouponService.syncOrderCouponLifecycle({
    orderId: String(firstRedemption.orderId),
    tenantId: String(tenantA),
    newOrderStatus: 'confirmed',
    newPaymentStatus: 'unpaid',
  });

  const secondRedemption = await CouponRedemption.findOne({ couponId: fixCoupon._id, status: 'pending' });
  assert.ok(secondRedemption);
  await CouponService.syncOrderCouponLifecycle({
    orderId: String(secondRedemption.orderId),
    tenantId: String(tenantA),
    newOrderStatus: 'cancelled',
    newPaymentStatus: 'unpaid',
  });

  const analytics = await CouponService.getCouponAnalytics(String(fixCoupon._id), String(tenantA));
  assert.equal(analytics.usedCount, 1);
  assert.equal(analytics.pendingCount, 0);
  assert.equal(analytics.remainingQuantity, 1);
  assert.equal(analytics.totalDiscountGiven, 100);
  assert.equal(analytics.reversedDiscount, 100);

  // Cross-merchant isolation: Tenant B cannot access Tenant A's coupon
  await assert.rejects(
    () => CouponService.getCouponById(String(fixCoupon._id), String(tenantB)),
    /Coupon not found/
  );

  // Server-side pagination & filtering
  const page1 = await CouponService.getCouponsByTenant(String(tenantA), {
    page: 1,
    limit: 5,
    status: 'ACTIVE',
  });
  assert.equal(page1.data.length, 5);
  assert.equal(page1.meta.summary.totalCoupons, 20);
  assert.equal(page1.meta.summary.availableSlots, 0);
});

test('17. OrderService.createOrder works both without coupon and with coupon + perCustomerLimit', async () => {
  // Without coupon
  const plainOrder = await OrderService.createOrder({
    customerName: 'Plain Customer',
    customerPhone: '01722222222',
    shippingAddress: 'House 1, Dhanmondi, Dhaka, Dhaka',
    items: [
      {
        productId: String(productA._id),
        title: productA.title,
        price: 1000,
        quantity: 1,
        image: 'img.jpg',
      },
    ],
    tenantId: tenantA,
  } as any);
  assert.equal(plainOrder.discount, 0);
  assert.equal(plainOrder.subTotal, 1000);

  // With PCT10 coupon
  const couponOrder = await OrderService.createOrder({
    customerName: 'Coupon Customer',
    customerPhone: '01733333333',
    shippingAddress: 'House 2, Dhanmondi, Dhaka, Dhaka',
    items: [
      {
        productId: String(productA._id),
        title: productA.title,
        price: 1000,
        quantity: 2,
        image: 'img.jpg',
      },
    ],
    tenantId: tenantA,
    couponCode: 'PCT10',
  } as any);
  assert.equal(couponOrder.discount, 150);
  assert.equal(couponOrder.couponCode, 'PCT10');
  assert.equal(couponOrder.totalPrice, 2000 - 150 + couponOrder.shippingCharge);

  // Same customer trying PCT10 again (perCustomerLimit = 1) must fail
  await assert.rejects(
    () =>
      OrderService.createOrder({
        customerName: 'Coupon Customer',
        customerPhone: '01733333333',
        shippingAddress: 'House 2, Dhanmondi, Dhaka, Dhaka',
        items: [
          {
            productId: String(productA._id),
            title: productA.title,
            price: 1000,
            quantity: 1,
            image: 'img.jpg',
          },
        ],
        tenantId: tenantA,
        couponCode: 'PCT10',
      } as any),
    /already used this coupon/
  );

  // Cancel couponOrder -> coupon quantity must be restored & customer can reuse PCT10
  await OrderService.updateOrder(
    String(couponOrder._id),
    { status: 'cancelled' },
    String(tenantA)
  );
  const pctAfterCancel = await Coupon.findOne({ tenantId: tenantA, code: 'PCT10' });
  assert.ok(pctAfterCancel);
  assert.equal(pctAfterCancel.usedCount, 0);
  assert.equal(pctAfterCancel.pendingCount, 0);
  assert.equal(pctAfterCancel.reversedDiscountAmount, 150);

  const reusedValidation = await CouponService.validateCouponForOrder({
    tenantId: String(tenantA),
    code: 'PCT10',
    items: [{ productId: String(productA._id), quantity: 1 }],
    customerPhone: '01733333333',
  });
  assert.equal(reusedValidation.valid, true);
  assert.equal(reusedValidation.discountAmount, 100);
});
