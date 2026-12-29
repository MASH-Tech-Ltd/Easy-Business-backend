import { Schema, model } from 'mongoose';
import { ISubscription } from './subscription.interface';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';

const subscriptionSchema = new Schema<ISubscription>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    packageId: { type: Schema.Types.ObjectId, ref: 'Package', required: false, default: null },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'expired', 'cancelled', 'pending'], default: 'active' },
    activationType: { type: String, enum: ['immediate', 'queue'], default: 'immediate' },
    isTrial: { type: Boolean, default: false },
    bonusAddonsGranted: { type: Boolean, default: false },
    expiryWarningSent: { type: Boolean, default: false },
    expiryWarningSentAt: { type: Date, default: null },
    originalPrice: { type: Number, default: null },
    paidAmount: { type: Number, default: null },
    discountApplied: { type: Schema.Types.Mixed, default: null },
    purchasedAddons: [
      {
        addonId: { type: Schema.Types.ObjectId, ref: 'Addon' },
        limit: { type: Number, default: 0 },
        used: { type: Number, default: 0 },
        freeLimit: { type: Number, default: 0 },
        freeUsed: { type: Number, default: 0 },
        paidLimit: { type: Number, default: 0 },
        paidUsed: { type: Number, default: 0 },
        lastResetDate: { type: Date },
        nextResetDate: { type: Date },
        isActive: { type: Boolean, default: false },
        status: { type: String, enum: ['pending', 'active', 'rejected', 'inactive', 'terminated'], default: 'pending' },
        requestedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({ tenantId: 1, status: 1, endDate: -1 });

subscriptionSchema.post('save', function (doc: any) {
  if (doc?.tenantId) {
    void CacheInvalidation.invalidateSubscription(String(doc.tenantId));
  }
});

subscriptionSchema.post('findOneAndUpdate', function (doc: any) {
  if (doc?.tenantId) {
    void CacheInvalidation.invalidateSubscription(String(doc.tenantId));
  }
});

const invalidateFromQuery = async (ctx: any) => {
  try {
    const query = ctx.getQuery?.() || {};
    if (query.tenantId) {
      void CacheInvalidation.invalidateSubscription(String(query.tenantId));
      return;
    }
    if (query._id) {
      const doc = await ctx.model.findOne({ _id: query._id }).select('tenantId').lean();
      if (doc?.tenantId) {
        void CacheInvalidation.invalidateSubscription(String(doc.tenantId));
      }
    }
  } catch {
    // Non-blocking cache invalidation
  }
};

subscriptionSchema.post('updateOne', function () {
  void invalidateFromQuery(this);
});

subscriptionSchema.post('updateMany', function () {
  void invalidateFromQuery(this);
});

export const Subscription = model<ISubscription>('Subscription', subscriptionSchema);
