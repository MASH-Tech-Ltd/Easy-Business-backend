import { Schema, model } from 'mongoose';
import { IPlatformPaymentSubmission, IPlatformPaymentSettings } from './billing.interface';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';

const platformPaymentSubmissionSchema = new Schema<IPlatformPaymentSubmission>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    purpose: { type: String, enum: ['addon', 'package', 'renewal', 'other'], default: 'addon' },
    purposeTitle: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    provider: { type: String, required: true },
    senderNumber: { type: String, required: true },
    transactionId: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    approvedAt: { type: Date },
    note: { type: String },
    adminFeedback: { type: String },
    confirmationEmailSentCount: { type: Number, default: 0 },
    lastConfirmationEmailSentAt: { type: Date },
    resourceAddonPurchaseId: { type: Schema.Types.ObjectId, ref: 'ResourceAddonPurchase', default: null },
  },
  { timestamps: true }
);

platformPaymentSubmissionSchema.index({ purpose: 1, createdAt: -1 });
platformPaymentSubmissionSchema.index({ tenantId: 1, purpose: 1, createdAt: -1 });

platformPaymentSubmissionSchema.post('save', function () {
  void CacheInvalidation.invalidateAdminAddonRequests();
});
platformPaymentSubmissionSchema.post('findOneAndUpdate', function () {
  void CacheInvalidation.invalidateAdminAddonRequests();
});

export const PlatformPaymentSubmission = model<IPlatformPaymentSubmission>(
  'PlatformPaymentSubmission',
  platformPaymentSubmissionSchema
);

const platformPaymentSettingsSchema = new Schema<IPlatformPaymentSettings>(
  {
    accounts: [
      {
        id: { type: String, required: true },
        provider: { type: String, required: true },
        type: { type: String, required: true },
        accountNumber: { type: String, required: true },
        accountName: { type: String },
        bankName: { type: String },
        branchName: { type: String },
        instructions: { type: String, default: '' },
        isActive: { type: Boolean, default: true },
      },
    ],
    gatewaySettings: {
      sslCommerzEnabled: { type: Boolean, default: false },
      bKashCheckoutEnabled: { type: Boolean, default: false },
      stripeEnabled: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export const PlatformPaymentSettings = model<IPlatformPaymentSettings>(
  'PlatformPaymentSettings',
  platformPaymentSettingsSchema
);
