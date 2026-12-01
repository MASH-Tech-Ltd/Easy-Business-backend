import { Router } from 'express';
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  getSmsBalance,
  sendManualSms,
  getSmsLogs,
  getMySmsStats,
  sendOrderConfirmationSms,
  resendSms,
  registerFcmToken,
  removeFcmToken,
  getFcmStatus,
  sendTestFcm,
} from './notification.controller';
import { authMiddleware } from '../../middleware/authMiddleware';

const router = Router();

// Admin SMS Notification & Balance routes
router.get('/sms/balance', authMiddleware('super_admin'), getSmsBalance);
router.get('/sms/logs', authMiddleware('super_admin'), getSmsLogs);
router.post('/sms/send', authMiddleware('super_admin'), sendManualSms);
router.post('/sms/resend/:id', authMiddleware('super_admin'), resendSms);

// Merchant SMS count/logs & order confirmation SMS
router.get('/sms/my-stats', authMiddleware('tenant_admin'), getMySmsStats);
router.post('/sms/send-order-confirmation/:orderId', authMiddleware('tenant_admin'), sendOrderConfirmationSms);

// Admin FCM status & test push
router.get('/fcm/status', authMiddleware('super_admin'), getFcmStatus);
router.post('/fcm/test', authMiddleware('super_admin'), sendTestFcm);

// FCM device token registration (max 2 tokens per user)
router.post('/fcm-token', authMiddleware('tenant_admin', 'super_admin', 'affiliate_partner', 'customer'), registerFcmToken);
router.delete('/fcm-token', authMiddleware('tenant_admin', 'super_admin', 'affiliate_partner', 'customer'), removeFcmToken);

// Routes available to merchants, admins, and affiliate partners
router.use(authMiddleware('tenant_admin', 'super_admin', 'affiliate_partner'));

router.get('/my-notifications', getMyNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);

export const NotificationRoutes = router;
