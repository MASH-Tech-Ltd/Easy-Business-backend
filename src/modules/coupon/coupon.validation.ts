import { z } from 'zod';

const couponCodeRegex = /^[A-Za-z0-9_-]{2,32}$/;

const baseCouponBody = z.object({
  code: z
    .string({ message: 'Coupon code is required' })
    .trim()
    .toUpperCase()
    .regex(
      couponCodeRegex,
      'Coupon code must be 2-32 characters (letters, numbers, hyphens, or underscores only)'
    ),
  name: z
    .string({ message: 'Coupon name is required' })
    .trim()
    .min(2, 'Coupon name must be at least 2 characters')
    .max(100, 'Coupon name cannot exceed 100 characters'),
  description: z.string().trim().max(300).optional().default(''),
  discountType: z.enum(['percentage', 'fixed', 'free_shipping'], {
    message: 'Discount type must be percentage, fixed, or free_shipping',
  }),
  discountValue: z.coerce.number().min(0, 'Discount value cannot be negative'),
  maxDiscountAmount: z.coerce.number().min(0).nullable().optional(),
  minOrderAmount: z.coerce.number().min(0).optional().default(0),
  usageLimit: z.coerce
    .number({ message: 'Total usage quantity is required' })
    .int('Usage quantity must be a whole number')
    .min(1, 'Usage quantity must be at least 1'),
  perCustomerLimit: z.coerce
    .number()
    .int('Per-customer limit must be a whole number')
    .min(1, 'Per-customer limit must be at least 1')
    .optional()
    .default(1),
  maxTotalDiscountBudget: z.coerce.number().min(0).nullable().optional(),
  startDate: z.coerce.date({ message: 'Valid start date is required' }),
  expiryDate: z.coerce.date({ message: 'Valid expiry date is required' }),
  applicableProducts: z.array(z.string()).optional().default([]),
  applicableCategories: z.array(z.string()).optional().default([]),
  customerEligibility: z.enum(['all', 'new']).optional().default('all'),
  isActive: z.boolean().optional().default(true),
  autoApply: z.boolean().optional().default(false),
});

export const createCouponValidation = z.object({
  body: baseCouponBody
    .refine(
      (data) => data.expiryDate.getTime() > data.startDate.getTime(),
      {
        message: 'Expiry date must be after start date',
        path: ['expiryDate'],
      }
    )
    .refine(
      (data) => {
        if (data.discountType === 'percentage') {
          return data.discountValue > 0 && data.discountValue <= 100;
        }
        if (data.discountType === 'fixed') {
          return data.discountValue > 0;
        }
        return true;
      },
      {
        message:
          'Percentage discount must be between 1 and 100, and fixed discount must be greater than 0',
        path: ['discountValue'],
      }
    ),
});

export const updateCouponValidation = z.object({
  params: z.object({
    id: z.string().min(1, 'Coupon ID is required'),
  }),
  body: baseCouponBody
    .partial()
    .refine(
      (data) => {
        if (data.startDate && data.expiryDate) {
          return data.expiryDate.getTime() > data.startDate.getTime();
        }
        return true;
      },
      {
        message: 'Expiry date must be after start date',
        path: ['expiryDate'],
      }
    )
    .refine(
      (data) => {
        if (data.discountType === 'percentage' && data.discountValue !== undefined) {
          return data.discountValue > 0 && data.discountValue <= 100;
        }
        if (data.discountType === 'fixed' && data.discountValue !== undefined) {
          return data.discountValue > 0;
        }
        return true;
      },
      {
        message:
          'Percentage discount must be between 1 and 100, and fixed discount must be greater than 0',
        path: ['discountValue'],
      }
    ),
});

export const updateCouponStatusValidation = z.object({
  params: z.object({
    id: z.string().min(1, 'Coupon ID is required'),
  }),
  body: z.object({
    isActive: z.boolean({ message: 'isActive boolean is required' }),
  }),
});

export const validateCouponValidation = z.object({
  body: z.object({
    code: z
      .string({ message: 'Coupon code is required' })
      .trim()
      .min(1, 'Please enter a coupon code'),
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          quantity: z.coerce.number().int().min(1),
        })
      )
      .min(1, 'Cart items are required to validate coupon'),
    customerPhone: z.string().trim().optional(),
    shippingCharge: z.coerce.number().min(0).optional().default(0),
  }),
});

export const CouponValidation = {
  createCouponValidation,
  updateCouponValidation,
  updateCouponStatusValidation,
  validateCouponValidation,
};
