import { connectDatabase } from '../database/db';
import {
  AnalyticsEvent,
  ProductDailyAnalytics,
  StoreDailyAnalytics,
} from '../modules/analytics/analytics.model';

/**
 * One-time safe migration script:
 * 1) Aggregates all existing granular AnalyticsEvent documents day-wise per merchant & per product.
 * 2) Upserts into StoreDailyAnalytics & ProductDailyAnalytics using $max for counters
 *    (so existing daily counters are never double-counted) and $addToSet for uniqueVisitors.
 * 3) If `--delete` flag is passed, removes the migrated AnalyticsEvent documents afterwards.
 *
 * Usage:
 *   npx tsx src/scripts/migrateAnalyticsEvents.ts          # Dry-safe shift only (keeps old docs)
 *   npx tsx src/scripts/migrateAnalyticsEvents.ts --delete # Shift day-wise AND remove old docs
 */
async function run() {
  const shouldDelete = process.argv.includes('--delete');
  await connectDatabase();

  const totalEvents = await AnalyticsEvent.countDocuments();
  console.log(`[AnalyticsMigration] Found ${totalEvents} documents in analyticsevents.`);

  if (totalEvents === 0) {
    console.log('[AnalyticsMigration] Nothing to migrate. Exiting.');
    process.exit(0);
  }

  // 1. Aggregate day-wise per merchant store
  const storeDailyAgg = await AnalyticsEvent.aggregate([
    {
      $group: {
        _id: {
          tenantId: '$tenantId',
          dateStr: '$dateStr',
        },
        impressions: {
          $sum: { $cond: [{ $eq: ['$eventType', 'product_impression'] }, 1, 0] },
        },
        clicks: {
          $sum: { $cond: [{ $eq: ['$eventType', 'product_click'] }, 1, 0] },
        },
        visits: {
          $sum: { $cond: [{ $eq: ['$eventType', 'store_visit'] }, 1, 0] },
        },
        visitors: {
          $addToSet: { $ifNull: ['$visitorId', '$sessionId'] },
        },
      },
    },
  ]);

  if (storeDailyAgg.length > 0) {
    const storeOps = storeDailyAgg
      .filter((row) => row._id?.tenantId && row._id?.dateStr)
      .map((row) => {
        const cleanVisitors = (row.visitors || []).filter(
          (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v !== 'unknown_session'
        );
        const update: Record<string, unknown> = {
          $max: {
            impressions: row.impressions || 0,
            clicks: row.clicks || 0,
            visits: row.visits || 0,
          },
        };
        if (cleanVisitors.length > 0) {
          update.$addToSet = { uniqueVisitors: { $each: cleanVisitors } };
        }
        return {
          updateOne: {
            filter: { tenantId: row._id.tenantId, dateStr: row._id.dateStr },
            update,
            upsert: true,
          },
        };
      });

    if (storeOps.length > 0) {
      await StoreDailyAnalytics.bulkWrite(storeOps, { ordered: false });
      console.log(`[AnalyticsMigration] Shifted ${storeOps.length} store-day records into StoreDailyAnalytics.`);
    }
  }

  // 2. Aggregate day-wise per product
  const productDailyAgg = await AnalyticsEvent.aggregate([
    { $match: { productId: { $ne: null } } },
    {
      $group: {
        _id: {
          tenantId: '$tenantId',
          productId: '$productId',
          dateStr: '$dateStr',
        },
        impressions: {
          $sum: { $cond: [{ $eq: ['$eventType', 'product_impression'] }, 1, 0] },
        },
        clicks: {
          $sum: { $cond: [{ $eq: ['$eventType', 'product_click'] }, 1, 0] },
        },
      },
    },
  ]);

  if (productDailyAgg.length > 0) {
    const productOps = productDailyAgg
      .filter((row) => row._id?.tenantId && row._id?.productId && row._id?.dateStr)
      .map((row) => ({
        updateOne: {
          filter: {
            tenantId: row._id.tenantId,
            productId: row._id.productId,
            dateStr: row._id.dateStr,
          },
          update: {
            $max: {
              impressions: row.impressions || 0,
              clicks: row.clicks || 0,
            },
          },
          upsert: true,
        },
      }));

    if (productOps.length > 0) {
      await ProductDailyAnalytics.bulkWrite(productOps, { ordered: false });
      console.log(`[AnalyticsMigration] Shifted ${productOps.length} product-day records into ProductDailyAnalytics.`);
    }
  }

  // 3. Remove granular AnalyticsEvent documents if --delete is passed
  if (shouldDelete) {
    const delRes = await AnalyticsEvent.deleteMany({});
    console.log(`[AnalyticsMigration] Deleted ${delRes.deletedCount} legacy analyticsevents documents.`);
  } else {
    console.log('[AnalyticsMigration] Dry-safe shift complete. Re-run with --delete to remove analyticsevents.');
  }

  process.exit(0);
}

run().catch((err) => {
  console.error('[AnalyticsMigration] Failed:', err);
  process.exit(1);
});
