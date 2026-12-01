import type { MulticastMessage } from 'firebase-admin/messaging';
import config from '../../config';
import { getFirebaseMessaging, isFirebaseConfigured } from '../../config/firebase';
import CustomError from '../../helpers/CustomError';
import { User } from '../auth/auth.model';
import { GlobalSetting } from '../system/globalSetting.model';

export const MAX_FCM_TOKENS = 2;

const INVALID_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
]);

export interface SendPushPayload {
  userId: string;
  type: string;
  title: string;
  message: string;
  notificationId?: string | undefined;
  relatedEntityId?: string | undefined;
  tenantId?: string | undefined;
}

export interface SendPushResult {
  sent: number;
  failed: number;
  skipped?: boolean;
  reason?: string;
}

/**
 * Resolves the notification page route for a given user role so clicking
 * an FCM push notification always lands on that dashboard's notification page.
 */
export const getNotificationPageRoute = (role?: string): string => {
  if (role === 'tenant_admin') return '/dashboard/notifications';
  return '/notifications';
};

/**
 * Builds the full click URL for Web Push fcmOptions.link when a dashboard
 * base URL is configured, falling back to the relative notification page path.
 */
const getNotificationClickUrl = (role?: string): string => {
  const route = getNotificationPageRoute(role);
  const baseUrl =
    role === 'tenant_admin'
      ? config.firebase.merchantDashboardUrl
      : config.firebase.adminDashboardUrl;

  if (!baseUrl) return route;
  return `${baseUrl.replace(/\/+$/, '')}${route}`;
};

export const fcmService = {
  /**
   * Registers an FCM device token for a user, keeping at most 2 tokens.
   * Deduplicates existing tokens and evicts the oldest token when exceeding 2.
   */
  async registerFcmToken(userId: string, rawToken: string) {
    const token = typeof rawToken === 'string' ? rawToken.trim() : '';
    if (!token) {
      throw new CustomError(400, 'Valid FCM token is required');
    }

    // Ensure the same browser/device token is not attached to a previously logged-in user
    await User.updateMany(
      { _id: { $ne: userId }, fcmTokens: token },
      { $pull: { fcmTokens: token } }
    );

    const user = await User.findById(userId).select('+fcmTokens');
    if (!user) {
      throw new CustomError(404, 'User not found');
    }

    const existing = Array.isArray(user.fcmTokens) ? user.fcmTokens : [];
    const deduplicated = existing.filter((t) => t && t !== token);
    deduplicated.push(token);

    // Keep only the latest MAX_FCM_TOKENS (2) tokens; older ones are evicted
    const nextTokens = deduplicated.slice(-MAX_FCM_TOKENS);
    user.fcmTokens = nextTokens;
    await user.save();

    console.log(`[FCM] Registered token for user ${userId} (${nextTokens.length}/${MAX_FCM_TOKENS})`);

    return {
      tokenCount: nextTokens.length,
      maxTokens: MAX_FCM_TOKENS,
    };
  },

  /**
   * Removes a specific FCM token (or all tokens if omitted) for a user.
   */
  async removeFcmToken(userId: string, rawToken?: string) {
    const token = typeof rawToken === 'string' ? rawToken.trim() : '';
    if (token) {
      await User.updateOne({ _id: userId }, { $pull: { fcmTokens: token } });
    } else {
      await User.updateOne({ _id: userId }, { $set: { fcmTokens: [] } });
    }

    const user = await User.findById(userId).select('+fcmTokens').lean();
    return {
      tokenCount: Array.isArray(user?.fcmTokens) ? user.fcmTokens.length : 0,
      maxTokens: MAX_FCM_TOKENS,
    };
  },

  /**
   * Checks GlobalSetting.fcmSettings to determine whether FCM should be sent
   * for the given user role and notification type.
   */
  async isFcmEnabledForNotification(role: string | undefined, type: string): Promise<boolean> {
    const settings = await GlobalSetting.findOne().select('fcmSettings').lean();
    const fcmSettings = (settings as any)?.fcmSettings;

    if (!fcmSettings) return true;
    if (fcmSettings.enabled === false) return false;
    if (role === 'super_admin' && fcmSettings.enabledForAdmin === false) return false;
    if (role === 'tenant_admin' && fcmSettings.enabledForMerchant === false) return false;

    const enabledTypes = fcmSettings.enabledTypes;
    if (enabledTypes && typeof enabledTypes === 'object' && enabledTypes[type] === false) {
      return false;
    }

    return true;
  },

  /**
   * Returns FCM configuration status and current user's registered token count.
   */
  async getFcmStatus(userId: string) {
    const [settings, user] = await Promise.all([
      GlobalSetting.findOne().select('fcmSettings').lean(),
      User.findById(userId).select('+fcmTokens').lean(),
    ]);

    return {
      configured: isFirebaseConfigured(),
      maxTokensPerUser: MAX_FCM_TOKENS,
      registeredTokensCount: Array.isArray(user?.fcmTokens) ? user.fcmTokens.length : 0,
      fcmSettings: (settings as any)?.fcmSettings || {
        enabled: true,
        enabledForAdmin: true,
        enabledForMerchant: true,
        enabledTypes: {},
      },
    };
  },

  /**
   * Sends a push notification to all registered FCM tokens of an offline user
   * and automatically prunes invalid/expired tokens.
   */
  async sendPushToUser(payload: SendPushPayload): Promise<SendPushResult> {
    const messaging = getFirebaseMessaging();
    if (!messaging) {
      return { sent: 0, failed: 0, skipped: true, reason: 'firebase_not_configured' };
    }

    const user = await User.findById(payload.userId).select('role +fcmTokens').lean();
    if (!user) {
      return { sent: 0, failed: 0, skipped: true, reason: 'user_not_found' };
    }

    const allowed = await this.isFcmEnabledForNotification(user.role, payload.type);
    if (!allowed) {
      return { sent: 0, failed: 0, skipped: true, reason: 'disabled_by_settings' };
    }

    const tokens = Array.isArray(user.fcmTokens)
      ? user.fcmTokens.filter((t) => typeof t === 'string' && t.trim().length > 0)
      : [];

    if (tokens.length === 0) {
      return { sent: 0, failed: 0, skipped: true, reason: 'no_tokens' };
    }

    const routePath = getNotificationPageRoute(user.role);
    const clickUrl = getNotificationClickUrl(user.role);

    const multicastMessage: MulticastMessage = {
      tokens,
      notification: {
        title: payload.title,
        body: payload.message,
      },
      data: {
        type: String(payload.type || ''),
        notificationId: String(payload.notificationId || ''),
        relatedEntityId: String(payload.relatedEntityId || ''),
        tenantId: String(payload.tenantId || ''),
        click_action: routePath,
        url: routePath,
        route: routePath,
      },
      webpush: {
        fcmOptions: {
          link: clickUrl,
        },
        notification: {
          title: payload.title,
          body: payload.message,
          icon: '/masheco-logo.png',
          tag: payload.notificationId || payload.type || 'notification',
        },
        data: {
          url: routePath,
          click_action: routePath,
          type: String(payload.type || ''),
          notificationId: String(payload.notificationId || ''),
        },
      },
    };

    const batchResponse = await messaging.sendEachForMulticast(multicastMessage);
    console.log(
      `[FCM] Push to user ${payload.userId} (${payload.type}): sent=${batchResponse.successCount}, failed=${batchResponse.failureCount}`
    );
    if (batchResponse.failureCount > 0) {
      batchResponse.responses.forEach((resp, idx) => {
        if (!resp.success && resp.error) {
          console.warn(`[FCM] Token[${idx}] failed:`, resp.error.code, resp.error.message);
        }
      });
    }

    // Clean up expired or unregistered tokens automatically
    const invalidTokens: string[] = [];
    batchResponse.responses.forEach((resp, idx) => {
      const code = resp.error?.code;
      const token = tokens[idx];
      if (!resp.success && code && token && INVALID_TOKEN_CODES.has(code)) {
        invalidTokens.push(token);
      }
    });

    if (invalidTokens.length > 0) {
      await User.updateOne(
        { _id: payload.userId },
        { $pull: { fcmTokens: { $in: invalidTokens } } }
      );
    }

    return {
      sent: batchResponse.successCount,
      failed: batchResponse.failureCount,
    };
  },
};
