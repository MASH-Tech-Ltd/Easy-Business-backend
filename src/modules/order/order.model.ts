import { Schema, model } from 'mongoose';
import { IOrder } from './order.interface';

const orderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, unique: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerEmail: { type: String, trim: true },
    shippingAddress: { type: String, required: true },
    note: { type: String },
    items: [
      {
        productId: { type: String, required: true },
        variantId: { type: String },
        color: { type: String, trim: true },
        size: { type: String, trim: true },
        title: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, default: 1 },
        image: { type: String, required: true },
      }
    ],
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    subTotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponId: { type: Schema.Types.ObjectId, ref: 'Coupon' },
    couponCode: { type: String, trim: true, uppercase: true },
    shippingCharge: { type: Number, default: 0 },
    deliveryMethod: {
      type: String,
      enum: ['standard', 'post_office'],
      default: 'standard',
    },
    postOfficeName: { type: String, trim: true },
    totalPrice: { type: Number, required: true },
    isDeliveryChargePaid: { type: Boolean, default: false },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'failed', 'refunded'],
      default: 'unpaid',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'],
      default: 'pending',
    },
    orderSourceType: {
      type: String,
      enum: ['storefront', 'manual'],
      default: 'storefront',
    },
    orderSource: {
      type: String,
      default: 'Website',
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    courierProvider: { type: String },
    consignmentId: { type: String },
    trackingUrl: { type: String },
    confirmedAt: { type: Date },
    autoDeliveredAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ tenantId: 1, createdAt: -1 });
orderSchema.index({ tenantId: 1, status: 1, createdAt: -1 });
orderSchema.index({ tenantId: 1, orderSourceType: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1, status: 1, tenantId: 1 });
orderSchema.index({ customerPhone: 1 });
orderSchema.index({ status: 1, confirmedAt: 1, updatedAt: 1 });

export const Order = model<IOrder>('Order', orderSchema);
