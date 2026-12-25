import { Document, Schema, Types, model } from 'mongoose';

export interface IAiUsage extends Document {
  tenantId: Types.ObjectId;
  dateKey: string; // YYYY-MM-DD (UTC)
  count: number;
  lifetimeCount?: number;
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  lastUsedAt: Date;
}

const aiUsageSchema = new Schema<IAiUsage>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    dateKey: { type: String, required: true },
    count: { type: Number, required: true, default: 0, min: 0 },
    lifetimeCount: { type: Number, default: 0, min: 0 },
    promptTokens: { type: Number, default: 0, min: 0 },
    outputTokens: { type: Number, default: 0, min: 0 },
    totalTokens: { type: Number, default: 0, min: 0 },
    lastUsedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

aiUsageSchema.index({ tenantId: 1, dateKey: 1 }, { unique: true });
aiUsageSchema.index({ dateKey: 1 });

export const AiUsage = model<IAiUsage>('AiUsage', aiUsageSchema);

export interface IAiErrorEntry {
  code: number;
  message: string;
  tenantId?: string;
  occurredAt: Date;
}

export interface IAiGlobalStats {
  _id: string;
  totalRequests: number;
  totalPromptTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  burnedRequests: number;
  burnedTokens: number;
  // Rolling minute & day window counters (no per-request documents)
  minuteKey: string; // YYYY-MM-DDTHH:MM (UTC)
  minuteRequests: number;
  minuteTokens: number;
  dayKey: string; // YYYY-MM-DD (UTC)
  dayRequests: number;
  dayTokens: number;
  // Admin-configurable Free Tier & Per-Merchant daily guardrails
  dailyLimit?: number;
  rpmLimit?: number;
  tpmLimit?: number;
  rpdLimit?: number;
  showBetaBadge?: boolean;
  recentErrors: IAiErrorEntry[];
  lastUsedAt: Date;
}

const aiGlobalStatsSchema = new Schema<IAiGlobalStats>(
  {
    _id: { type: String, required: true },
    totalRequests: { type: Number, default: 0, min: 0 },
    totalPromptTokens: { type: Number, default: 0, min: 0 },
    totalOutputTokens: { type: Number, default: 0, min: 0 },
    totalTokens: { type: Number, default: 0, min: 0 },
    burnedRequests: { type: Number, default: 0, min: 0 },
    burnedTokens: { type: Number, default: 0, min: 0 },
    minuteKey: { type: String, default: '' },
    minuteRequests: { type: Number, default: 0, min: 0 },
    minuteTokens: { type: Number, default: 0, min: 0 },
    dayKey: { type: String, default: '' },
    dayRequests: { type: Number, default: 0, min: 0 },
    dayTokens: { type: Number, default: 0, min: 0 },
    dailyLimit: { type: Number, min: 1 },
    rpmLimit: { type: Number, min: 1 },
    tpmLimit: { type: Number, min: 1000 },
    rpdLimit: { type: Number, min: 1 },
    showBetaBadge: { type: Boolean, default: true },
    recentErrors: {
      type: [
        {
          code: { type: Number, required: true },
          message: { type: String, required: true },
          tenantId: { type: String },
          occurredAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    lastUsedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export const AiGlobalStats = model<IAiGlobalStats>('AiGlobalStats', aiGlobalStatsSchema);
