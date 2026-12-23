import cron from 'node-cron';
import { Order } from './order.model';
import { GlobalSetting } from '../system/globalSetting.model';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';

const DEFAULT_AUTO_DELIVER_DAYS = 10;

export const runAutoDeliverConfirmedOrders = async (): Promise<{
  updatedCount: number;
  daysThreshold: number;
}> => {
  try {
    const settings = await GlobalSetting.findOne()
      .select('autoDeliverEnabled autoDeliverAfterDays')
      .lean();

    if (settings && settings.autoDeliverEnabled === false) {
      return { updatedCount: 0, daysThreshold: settings.autoDeliverAfterDays ?? DEFAULT_AUTO_DELIVER_DAYS };
    }

    const rawDays = Number(settings?.autoDeliverAfterDays ?? DEFAULT_AUTO_DELIVER_DAYS);
    const daysThreshold =
      Number.isFinite(rawDays) && rawDays >= 1 ? Math.min(365, Math.round(rawDays)) : DEFAULT_AUTO_DELIVER_DAYS;

    const now = new Date();
    const cutoffDate = new Date(now.getTime() - daysThreshold * 24 * 60 * 60 * 1000);

    const filter: Record<string, any> = {
      status: 'confirmed',
      $or: [
        { confirmedAt: { $lte: cutoffDate } },
        { confirmedAt: { $exists: false }, updatedAt: { $lte: cutoffDate } },
        { confirmedAt: null, updatedAt: { $lte: cutoffDate } },
      ],
    };

    const staleOrders = await Order.find(filter).select('_id tenantId').lean();
    if (staleOrders.length === 0) {
      return { updatedCount: 0, daysThreshold };
    }

    const orderIds = staleOrders.map((o) => o._id);
    const updateRes = await Order.updateMany(
      { _id: { $in: orderIds }, status: 'confirmed' },
      { $set: { status: 'delivered', autoDeliveredAt: now } }
    );

    const tenantIds = Array.from(
      new Set(staleOrders.map((o) => o.tenantId?.toString()).filter(Boolean))
    ) as string[];

    for (const tid of tenantIds) {
      void CacheInvalidation.invalidateMerchantDashboard(tid);
    }

    const updatedCount = updateRes.modifiedCount || 0;
    if (updatedCount > 0) {
      console.log(
        `[OrderAutoDeliver] Auto-delivered ${updatedCount} confirmed order(s) older than ${daysThreshold} day(s) across ${tenantIds.length} merchant(s).`
      );
    }

    return { updatedCount, daysThreshold };
  } catch (err) {
    console.error('[OrderAutoDeliver] Failed to auto-deliver confirmed orders:', err);
    return { updatedCount: 0, daysThreshold: DEFAULT_AUTO_DELIVER_DAYS };
  }
};

export const initOrderAutoDeliverCron = (): void => {
  // Run every day at 3 AM
  cron.schedule('0 3 * * *', () => {
    void runAutoDeliverConfirmedOrders();
  },{
    timezone: 'Asia/Dhaka'
  });

  // Also run once shortly after server startup
  setTimeout(() => {
    void runAutoDeliverConfirmedOrders();
  }, 15000).unref();

  console.log('[OrderAutoDeliver] Cron scheduled (hourly check for confirmed orders).');
};
