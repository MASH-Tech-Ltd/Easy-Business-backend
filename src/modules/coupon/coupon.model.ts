import { Schema, model } from 'mongoose';
import { ICoupon, ICouponRedemption } from './coupon.interface';

const couponSchema = new Schema<ICoupon>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed', 'free_shipping'],
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    maxDiscountAmount: {
      type: Number,
      min: 0,
      default: null,
    },
    minOrderAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    usageLimit: {
      type: Number,
      required: true,
      min: 1,
    },
    usedCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    pendingCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    perCustomerLimit: {
      type: Number,
      min: 1,
      default: 1,
    },
    maxTotalDiscountBudget: {
      type: Number,
      min: 0,
      default: null,
    },
    totalDiscountGiven: {
      type: Number,
      min: 0,
      default: 0,
    },
    pendingDiscountAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    reversedDiscountAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    startDate: {
      type: Date,
      required: true,
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    applicableProducts: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    applicableCategories: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    customerEligibility: {
      type: String,
      enum: ['all', 'new'],
      default: 'all',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    autoApply: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Merchant-scoped unique coupon code
couponSchema.index({ tenantId: 1, code: 1 }, { unique: true });
couponSchema.index({ tenantId: 1, isActive: 1, expiryDate: 1 });
couponSchema.index({ tenantId: 1, discountType: 1, createdAt: -1 });
couponSchema.index({ tenantId: 1, createdAt: -1 });

export const Coupon = model<ICoupon>('Coupon', couponSchema);

const couponRedemptionSchema = new Schema<ICouponRedemption>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    couponId: {
      type: Schema.Types.ObjectId,
      ref: 'Coupon',
      required: true,
    },
    couponCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },
    orderNumber: {
      type: String,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    appliedDiscount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'reversed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

couponRedemptionSchema.index({ tenantId: 1, couponId: 1, customerPhone: 1, status: 1 });
couponRedemptionSchema.index({ tenantId: 1, couponId: 1, status: 1 });

export const CouponRedemption = model<ICouponRedemption>(
  'CouponRedemption',
  couponRedemptionSchema
);
