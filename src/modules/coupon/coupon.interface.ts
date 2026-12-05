import { Document, Types } from 'mongoose';

export type TDiscountType = 'percentage' | 'fixed' | 'free_shipping';
export type TCustomerEligibility = 'all' | 'new';
export type TCouponComputedStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SCHEDULED'
  | 'EXPIRED'
  | 'EXHAUSTED';
export type TRedemptionStatus = 'pending' | 'completed' | 'reversed';

export const MAX_COUPONS_PER_MERCHANT = 20;

export interface ICoupon extends Document {
  tenantId: Types.ObjectId;
  code: string;
  name: string;
  description?: string;
  discountType: TDiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount: number;
  usageLimit: number;
  usedCount: number;
  pendingCount: number;
  perCustomerLimit: number;
  maxTotalDiscountBudget?: number | null;
  totalDiscountGiven: number;
  pendingDiscountAmount: number;
  reversedDiscountAmount: number;
  startDate: Date;
  expiryDate: Date;
  applicableProducts: Types.ObjectId[];
  applicableCategories: Types.ObjectId[];
  customerEligibility: TCustomerEligibility;
  isActive: boolean;
  autoApply: boolean;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICouponRedemption extends Document {
  tenantId: Types.ObjectId;
  couponId: Types.ObjectId;
  couponCode: string;
  orderId: Types.ObjectId;
  orderNumber?: string;
  customerPhone: string;
  appliedDiscount: number;
  status: TRedemptionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICouponValidationItemInput {
  productId: string;
  quantity: number;
  price?: number;
}

export interface ICouponValidationResult {
  valid: boolean;
  status: TCouponComputedStatus | 'INVALID';
  couponId: string;
  code: string;
  name: string;
  discountType: TDiscountType;
  discountValue: number;
  discountAmount: number;
  waivedShipping: boolean;
  subTotal: number;
  shippingCharge: number;
  finalTotal: number;
  message: string;
}

export interface ICouponAnalytics {
  couponId: string;
  code: string;
  name: string;
  status: TCouponComputedStatus;
  totalQuantity: number;
  usedCount: number;
  pendingCount: number;
  remainingQuantity: number;
  totalSuccessfulRedemptions: number;
  totalDiscountGiven: number;
  totalCustomerSavings: number;
  pendingDiscount: number;
  reversedDiscount: number;
  totalOrdersGenerated: number;
  maxTotalDiscountBudget: number | null;
}
