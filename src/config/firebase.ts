import { cert, getApps, initializeApp, ServiceAccount } from 'firebase-admin/app';
import { getMessaging, Messaging } from 'firebase-admin/messaging';
import fs from 'fs';
import path from 'path';
import config from './index';

let initialized = false;
let initAttempted = false;

/**
 * Resolves Firebase service account credentials from environment configuration.
 * Supports JSON string (raw or base64), file path, or individual env fields.
 */
function resolveServiceAccount(): ServiceAccount | null {
  const { serviceAccountJson, serviceAccountPath, projectId, clientEmail, privateKey } = config.firebase;

  if (serviceAccountJson) {
    try {
      const raw = serviceAccountJson.startsWith('{')
        ? serviceAccountJson
        : Buffer.from(serviceAccountJson, 'base64').toString('utf8');
      return JSON.parse(raw) as ServiceAccount;
    } catch (error) {
      console.error('[FCM] Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', error);
    }
  }

  if (serviceAccountPath) {
    try {
      const resolvedPath = path.isAbsolute(serviceAccountPath)
        ? serviceAccountPath
        : path.resolve(process.cwd(), serviceAccountPath);
      if (fs.existsSync(resolvedPath)) {
        const content = fs.readFileSync(resolvedPath, 'utf8');
        return JSON.parse(content) as ServiceAccount;
      }
      console.warn(`[FCM] Service account file not found at: ${resolvedPath}`);
    } catch (error) {
      console.error('[FCM] Failed to read FIREBASE_SERVICE_ACCOUNT_PATH:', error);
    }
  }

  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey,
    };
  }

  return null;
}

/**
 * Initializes Firebase Admin SDK once and returns the Messaging instance,
 * or null if credentials are not configured.
 */
export const getFirebaseMessaging = (): Messaging | null => {
  if (initialized && getApps().length > 0) {
    return getMessaging();
  }

  if (!initAttempted) {
    initAttempted = true;
    try {
      if (getApps().length > 0) {
        initialized = true;
        return getMessaging();
      }

      const serviceAccount = resolveServiceAccount();
      if (serviceAccount) {
        initializeApp({
          credential: cert(serviceAccount),
        });
        initialized = true;
        console.log('[FCM] Firebase Admin SDK initialized successfully.');
        return getMessaging();
      }

      console.warn(
        '[FCM] Firebase Admin credentials not configured. Push notifications will be skipped until configured.'
      );
    } catch (error) {
      console.error('[FCM] Failed to initialize Firebase Admin SDK:', error);
    }
  }

  return null;
};

export const isFirebaseConfigured = (): boolean => {
  return getFirebaseMessaging() !== null;
};
