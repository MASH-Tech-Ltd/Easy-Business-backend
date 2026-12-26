import { Schema, model } from 'mongoose';
import { ITenant } from './tenant.interface';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';

const tenantSchema = new Schema<ITenant>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    domain: { type: String, unique: true, sparse: true },
    customDomain: { type: String, unique: true, sparse: true },
    logo: { type: String },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['active', 'inactive', 'suspended', 'pending', 'banned'], default: 'pending' },
    isOnline: { type: Boolean, default: true },
    isOnlineByAdmin: { type: Boolean, default: true },
    isPlatformDemo: { type: Boolean, default: false },
    domainStatus: { type: String, enum: ['pending', 'active', 'failed'], default: 'pending' },
    sslValidationRecords: [{ type: Schema.Types.Mixed }],
    contactEmail: { type: String },
    contactPhone: { type: String },
    contactAddress: { type: String },
    description: { type: String },
    theme: { type: Schema.Types.Mixed },
    settings: { type: Schema.Types.Mixed },
    showDemoSeed: { type: Boolean, default: true },
    freeAutofillUsed: { type: Number, default: 0, min: 0 },
    slugChanges: [{ type: Date }],
    referralCodeUsed: { type: String, trim: true },
    referredBy: { type: String, trim: true },
    referralDiscount: {
      referralCode: { type: String },
      discountType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
      discountValue: { type: Number, default: 0 },
      used: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

tenantSchema.index({ slug: 1, status: 1 });
tenantSchema.index({ customDomain: 1, status: 1 });
tenantSchema.index({ domain: 1, status: 1 });
tenantSchema.index({ ownerId: 1 });
tenantSchema.index({ status: 1, updatedAt: -1 });
tenantSchema.index({ createdAt: -1 });

tenantSchema.post('save', function () {
  void CacheInvalidation.invalidateAdminTenants();
});
tenantSchema.post('findOneAndUpdate', function () {
  void CacheInvalidation.invalidateAdminTenants();
});
tenantSchema.post('findOneAndDelete', function () {
  void CacheInvalidation.invalidateAdminTenants();
});

export const Tenant = model<ITenant>('Tenant', tenantSchema);
