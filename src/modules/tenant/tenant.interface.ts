import { Document, Types } from 'mongoose';

export interface ITenant extends Document {
  name: string;
  tenetId: string;
  domain?: string | undefined;
  slug: string;
  customDomain?: string | undefined;
  logo?: string;
  ownerId?: Types.ObjectId;
  status: 'active' | 'inactive' | 'suspended' | 'pending' | 'banned';
  isOnline?: boolean;
  isOnlineByAdmin?: boolean;
  isPlatformDemo?: boolean;
  domainStatus?: 'pending' | 'active' | 'failed' | undefined;
  sslValidationRecords?: any[];
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  description?: string;
  theme?: Record<string, any>;
  settings?: Record<string, any>;
  showDemoSeed?: boolean;
  freeAutofillUsed?: number;
  slugChanges?: Date[];
  referralCodeUsed?: string;
  referredBy?: string;
  referralDiscount?: {
    referralCode: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    used: boolean;
  };
}
