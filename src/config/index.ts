import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const isProduction = process.env.NODE_ENV === 'production';

// Block common fallback values and template tokens from running in production
const FORBIDDEN_PROD_SECRETS = new Set([
  'secret',
  'superadmin123',
  'admin123',
  'super_secret_jwt_access_key_for_famous_electronics',
  'super_secret_jwt_refresh_key_for_famous_electronics',
  'super_secret_jwt_key_for_famous_electronics',
  'insecure-dev-access-secret',
  'insecure-dev-refresh-secret',
  'insecure-dev-reset-pass-secret',
  'insecure-dev-password',
]);

/**
 * Validates and retrieves required secrets.
 * Crashes early in production if missing or using insecure template defaults.
 */
const requireSecret = (key: string, devFallback: string): string => {
  const value = process.env[key]?.trim();

  if (!value) {
    if (isProduction) {
      console.error(`[FATAL] Missing required secret '${key}' in production environment.`);
      process.exit(1);
    }
    console.warn(`[WARN] '${key}' not defined. Using local insecure fallback.`);
    return devFallback;
  }

  if (isProduction && FORBIDDEN_PROD_SECRETS.has(value)) {
    console.error(`[FATAL] Secret '${key}' is using an insecure default or template value in production.`);
    process.exit(1);
  }

  return value;
};

const config = {
  // Application & Runtime
  app: {
    env: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 8000,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    allowedOrigins: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()) : [],
    baseDomain: process.env.BASE_DOMAIN || 'localhost',
  },

  // Database
  database: {
    url: process.env.DATABASE_URL || 'mongodb://localhost:27017/electronics',
    backupUrl: process.env.BACKUP_DATABASE_URL || '',
  },

  // Security & Authentication
  security: {
    bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
    encryptionSecretKey: requireSecret('ENCRYPTION_SECRET_KEY', 'insecure-dev-encryption-secret'),
  },

  jwt: {
    accessSecret: requireSecret('JWT_ACCESS_SECRET', 'insecure-dev-access-secret'),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '1d',
    refreshSecret: requireSecret('JWT_REFRESH_SECRET', 'insecure-dev-refresh-secret'),
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    resetSecret: requireSecret('RESET_PASS_TOKEN_SECRET', 'insecure-dev-reset-pass-secret'),
    resetExpiresIn: process.env.RESET_PASS_TOKEN_EXPIRES_IN || '10m',
  },

  // Super Admin Bootstrap Credentials
  superAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL || 'admin@gmail.com',
    password: requireSecret('SUPER_ADMIN_PASSWORD', 'insecure-dev-password'),
  },

  // Cloudinary Media Storage
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },

  // Media storage provider selection for NEW uploads.
  // 'cloudinary' (default) keeps legacy behaviour; 'r2' routes new uploads to Cloudflare R2.
  // Existing images are always served/deleted by the provider they were stored with.
  media: {
    storageProvider: (process.env.MEDIA_STORAGE_PROVIDER || 'cloudinary').trim().toLowerCase(),
    // Opt-in daily sync of R2 delivery analytics from the Cloudflare GraphQL API
    analyticsSyncEnabled: process.env.MEDIA_ANALYTICS_SYNC === 'true',
    // Default per-merchant image storage quota (2 GB). Set to 0 to disable enforcement.
    merchantStorageLimitBytes:
      Number(process.env.MEDIA_MERCHANT_STORAGE_LIMIT_BYTES) || 2 * 1024 * 1024 * 1024,
  },

  // Cloudflare R2 (S3-compatible) — server-side only, never expose to frontends
  r2: {
    accountId: process.env.R2_ACCOUNT_ID?.trim() || '',
    accessKeyId: process.env.R2_ACCESS_KEY_ID?.trim() || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY?.trim() || '',
    bucketName: process.env.R2_BUCKET_NAME?.trim() || 'masheco-media',
    endpoint: process.env.R2_ENDPOINT?.trim() || '',
    publicUrl: (process.env.R2_PUBLIC_URL?.trim() || 'https://media.masheco.com').replace(/\/+$/, ''),
  },

  // Storefront Integration
  storefront: {
    apiKey: process.env.STOREFRONT_API_KEY || '',
  },

  // Mailer (SMTP)
  mail: {
    host: process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com',
    port: Number(process.env.BREVO_SMTP_PORT) || 587,
    user: process.env.BREVO_SMTP_USER || '',
    pass: process.env.BREVO_SMTP_PASS || '',
    from: process.env.BREVO_SMTP_FROM || 'contact@masheco.com',
  },

  // Cloudflare
  cloudflare: {
    zoneId: process.env.CLOUDFLARE_ZONE_ID || '',
    apiToken: process.env.CLOUDFLARE_API_TOKEN || '',
  },

  // BulkSMSBD Gateway (server-side only)
  sms: {
    enabled: process.env.BULKSMSBD_ENABLED === 'true',
    apiKey: process.env.BULKSMSBD_API_KEY?.trim() || '',
    senderId: process.env.BULKSMSBD_SENDER_ID?.trim() || '8809617629188',
    baseUrl: 'http://bulksmsbd.net/api',
  },

  // Firebase Cloud Messaging (FCM) — server-side only
  firebase: {
    serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim() || '',
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim() || '',
    projectId: process.env.FIREBASE_PROJECT_ID?.trim() || '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL?.trim() || '',
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim() || '',
    adminDashboardUrl: process.env.ADMIN_DASHBOARD_URL?.trim() || '',
    merchantDashboardUrl: process.env.MERCHANT_DASHBOARD_URL?.trim() || '',
  },

  // Google Gemini AI (server-side only — NEVER expose to frontends)
  ai: {
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
    geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
    geminiTimeoutMs: Math.max(2000, Number(process.env.GEMINI_TIMEOUT) || 15000),
    autofillDailyLimit: Math.max(1, Number(process.env.AI_AUTOFILL_DAILY_LIMIT) || 5),
    autofillMaxInputChars: Math.max(200, Number(process.env.AI_AUTOFILL_MAX_INPUT_CHARS) || 4000),
    autofillMaxOutputTokens: Math.max(256, Number(process.env.AI_AUTOFILL_MAX_OUTPUT_TOKENS) || 2048),
    rpmLimit: Math.max(1, Number(process.env.AI_RPM_LIMIT) || 15),
    tpmLimit: Math.max(1000, Number(process.env.AI_TPM_LIMIT) || 250000),
    rpdLimit: Math.max(1, Number(process.env.AI_RPD_LIMIT) || 500),
  },
} as const;

export type Config = typeof config;
export default config;
