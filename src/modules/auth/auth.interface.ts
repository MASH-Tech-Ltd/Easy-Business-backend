import { Document, Types } from 'mongoose';

export interface ILoginDevice {
  deviceKey: string;
  userAgent: string;
  browser?: string;
  os?: string;
  deviceType?: string;
  ipAddress?: string;
  lastLoginAt: Date;
  isBanned?: boolean;
  bannedAt?: Date;
  bannedReason?: string;
}

export interface IUser extends Document {
  email: string;
  password?: string; // Optional for OAuth
  role: 'super_admin' | 'tenant_admin' | 'customer' | 'affiliate_partner';
  tenantId?: Types.ObjectId; // Only for tenant_admin and customer
  name: string;
  phone?: string;
  address?: string;
  details?: string;
  avatar?: {
    public_id: string;
    secure_url: string;
    provider?: 'cloudinary' | 'r2';
  };
  passwordResetToken?: string | undefined;
  passwordResetExpires?: Date | undefined;
  refreshTokens?: {
    token: string;
    familyId?: string;
    prevToken?: string;
    rotatedAt?: Date;
    expiresAt?: Date;
  }[];
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  twoFactorTempSecret?: string;
  twoFactorRecoveryCodes?: string[];
  fcmTokens?: string[];
  lastLoginAt?: Date;
  lastLoginIp?: string;
  lastLoginDevice?: string;
  loginDevices?: ILoginDevice[];
  code?: string;
}
