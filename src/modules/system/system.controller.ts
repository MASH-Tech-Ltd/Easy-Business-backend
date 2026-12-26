import { Request, Response } from "express";
import ApiResponse from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import os from "os";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import v8 from "v8";
import { SecurityLog, BlockedIp, VisitorLog } from "./security.model";
import { GlobalSetting, DEFAULT_DEMO_VIDEOS } from "./globalSetting.model";
import { Tenant } from "../tenant/tenant.model";
import { isCloudflareProxyIp, isInternalOrWhitelistedIp, getClientIp } from "../../utils/ipHelper";
import { unblockIpFromCache, addIpToBlockedCache, refreshBlockedIpsCache } from "../../middleware/security.middleware";
import { runBackup } from "../../database/backup.cron";
import { BackupLogModel } from "../../database/backupLog.model";
import config from "../../config";
import { recordAffiliateAuditLog } from "../affiliate/affiliate.utils";
import { PlatformCapiService } from "../analytics/platformCapi.service";
import { CacheService } from "../../services/cache/cache.service";
import { CacheKeys } from "../../services/cache/cache.keys";
import { CACHE_TTL } from "../../services/cache/cache.ttl";

const DEFAULT_SIDEBAR_MENU: {
  id: string;
  isActive: boolean;
  badge: "none" | "new" | "beta";
  message?: string;
}[] = [
  { id: "manualOrders", isActive: true, badge: "new", message: "" },
  { id: "courier", isActive: true, badge: "beta", message: "" },
  { id: "fraudCheck", isActive: true, badge: "beta", message: "" },
  { id: "checkoutLeads", isActive: true, badge: "beta", message: "" },
  { id: "apiKeys", isActive: true, badge: "beta", message: "" },
];

const ensureSidebarMenuDefaults = async (settings: any) => {
  if (!Array.isArray(settings.sidebarMenu)) {
    settings.sidebarMenu = [...DEFAULT_SIDEBAR_MENU];
    await settings.save();
    return;
  }
  let modified = false;
  for (const defItem of DEFAULT_SIDEBAR_MENU) {
    if (!settings.sidebarMenu.some((item: any) => item.id === defItem.id)) {
      if (defItem.id === "manualOrders") {
        settings.sidebarMenu.unshift(defItem);
      } else {
        settings.sidebarMenu.push(defItem);
      }
      modified = true;
    }
  }
  if (modified) {
    settings.markModified("sidebarMenu");
    await settings.save();
  }
};

const ensureDemoVideosDefaults = async (settings: any) => {
  if (!Array.isArray(settings.demoVideos) || settings.demoVideos.length === 0) {
    settings.demoVideos = [...DEFAULT_DEMO_VIDEOS];
    settings.markModified("demoVideos");
    await settings.save();
    return;
  }
  let modified = false;
  for (const defItem of DEFAULT_DEMO_VIDEOS) {
    const existing = settings.demoVideos.find((item: any) => item.pageId === defItem.pageId || item.path === defItem.path);
    if (!existing) {
      settings.demoVideos.push(defItem);
      modified = true;
    } else {
      if (!existing.path || !existing.section || !existing.pageName) {
        existing.path = existing.path || defItem.path;
        existing.section = existing.section || defItem.section;
        existing.pageName = existing.pageName || defItem.pageName;
        modified = true;
      }
    }
  }
  if (modified) {
    settings.markModified("demoVideos");
    await settings.save();
  }
};

const getGlobalSettings = asyncHandler(async (req: Request, res: Response) => {
  let settings = await GlobalSetting.findOne();
  if (!settings) {
    settings = await GlobalSetting.create({});
  } else {
    await ensureSidebarMenuDefaults(settings);
    await ensureDemoVideosDefaults(settings);
  }
  ApiResponse.sendSuccess(res, 200, "Global settings retrieved", settings);
});

const updateGlobalSettings = asyncHandler(
  async (req: Request, res: Response) => {
    const payload = req.body;
    let settings = await GlobalSetting.findOne();
    if (!settings) {
      settings = new GlobalSetting();
    }

    if (payload.platformName !== undefined)
      settings.platformName = payload.platformName;
    if (payload.supportEmail !== undefined)
      settings.supportEmail = payload.supportEmail;
    if (payload.currency !== undefined) settings.currency = payload.currency;
    if (payload.timezone !== undefined) settings.timezone = payload.timezone;
    if (payload.maintenanceMode !== undefined)
      settings.maintenanceMode = payload.maintenanceMode;
    if (payload.maxTenants !== undefined)
      settings.maxTenants = payload.maxTenants;
    if (payload.allowRegistration !== undefined)
      settings.allowRegistration = payload.allowRegistration;
    if (payload.autoDeliverEnabled !== undefined)
      settings.autoDeliverEnabled = Boolean(payload.autoDeliverEnabled);
    if (payload.autoDeliverAfterDays !== undefined) {
      const days = Math.round(Number(payload.autoDeliverAfterDays));
      if (Number.isFinite(days)) {
        settings.autoDeliverAfterDays = Math.min(365, Math.max(1, days));
      }
    }
    if (payload.themePreviews !== undefined) {
      settings.themePreviews = {
        ...(settings.themePreviews || {}),
        ...payload.themePreviews,
      };
    }
    if (payload.couriers !== undefined) {
      settings.couriers = payload.couriers;
    }
    if (payload.sidebarMenu !== undefined) {
      settings.sidebarMenu = payload.sidebarMenu;
    }
    if (payload.socialLinks !== undefined) {
      settings.socialLinks = {
        ...(settings.socialLinks || {}),
        ...payload.socialLinks,
      };
      settings.markModified('socialLinks');
    }
    if (payload.demoVideosMasterEnabled !== undefined) {
      settings.demoVideosMasterEnabled = Boolean(payload.demoVideosMasterEnabled);
    }
    if (payload.demoVideos !== undefined && Array.isArray(payload.demoVideos)) {
      settings.demoVideos = payload.demoVideos;
      settings.markModified('demoVideos');
    }
    if (payload.affiliateSettings !== undefined) {
      const currentAff = (settings as any).affiliateSettings
        ? (settings as any).affiliateSettings.toObject
          ? (settings as any).affiliateSettings.toObject()
          : (settings as any).affiliateSettings
        : {};
      const nextAff = {
        ...currentAff,
        ...payload.affiliateSettings,
        notifications: {
          ...(currentAff.notifications || {}),
          ...(payload.affiliateSettings.notifications || {}),
        },
      };
      if (nextAff.defaultCommissionRate !== undefined) {
        nextAff.defaultCommissionRate = Math.min(100, Math.max(0, Number(nextAff.defaultCommissionRate)));
      }
      if (nextAff.commissionDurationMonths !== undefined) {
        nextAff.commissionDurationMonths = Math.min(60, Math.max(1, Number(nextAff.commissionDurationMonths)));
      }
      if (nextAff.minimumWithdrawalAmount !== undefined) {
        nextAff.minimumWithdrawalAmount = Math.max(1, Number(nextAff.minimumWithdrawalAmount));
      }
      if (nextAff.maxAffiliates !== undefined) {
        nextAff.maxAffiliates = Math.max(0, Number(nextAff.maxAffiliates));
      }
      (settings as any).affiliateSettings = nextAff;
      settings.markModified('affiliateSettings');

      await recordAffiliateAuditLog({
        actorId: (req as any).user?._id || null,
        actorRole: (req as any).user?.role || 'super_admin',
        action: 'GLOBAL_AFFILIATE_SETTINGS_UPDATED',
        targetType: 'settings',
        targetId: settings._id.toString(),
        ipAddress: getClientIp(req),
        metadata: payload.affiliateSettings,
      });
    }

    if (payload.fcmSettings !== undefined) {
      const currentFcm = (settings as any).fcmSettings
        ? (settings as any).fcmSettings.toObject
          ? (settings as any).fcmSettings.toObject()
          : (settings as any).fcmSettings
        : {};
      const nextFcm = {
        enabled:
          payload.fcmSettings.enabled !== undefined
            ? Boolean(payload.fcmSettings.enabled)
            : (currentFcm.enabled ?? true),
        enabledForAdmin:
          payload.fcmSettings.enabledForAdmin !== undefined
            ? Boolean(payload.fcmSettings.enabledForAdmin)
            : (currentFcm.enabledForAdmin ?? true),
        enabledForMerchant:
          payload.fcmSettings.enabledForMerchant !== undefined
            ? Boolean(payload.fcmSettings.enabledForMerchant)
            : (currentFcm.enabledForMerchant ?? true),
        enabledTypes: {
          ...(currentFcm.enabledTypes || {}),
          ...(payload.fcmSettings.enabledTypes && typeof payload.fcmSettings.enabledTypes === 'object'
            ? payload.fcmSettings.enabledTypes
            : {}),
        },
      };
      (settings as any).fcmSettings = nextFcm;
      settings.markModified('fcmSettings');
    }

    await settings.save();
    void CacheService.del(CacheKeys.platformPublicSettings());
    ApiResponse.sendSuccess(
      res,
      200,
      "Global settings updated successfully",
      settings,
    );
  },
);

const getThemePreviews = asyncHandler(async (req: Request, res: Response) => {
  const settings = await GlobalSetting.findOne();
  const themePreviews = settings?.themePreviews || {
    "design-01": "",
    "design-02": "",
    "design-03": "",
    "design-04": "",
    "design-05": "",
    "design-06": "",
  };
  ApiResponse.sendSuccess(
    res,
    200,
    "Theme preview links retrieved",
    themePreviews,
  );
});

const getPublicSettings = asyncHandler(async (req: Request, res: Response) => {
  const { value: publicData, hit } = await CacheService.getOrSet(
    CacheKeys.platformPublicSettings(),
    async () => {
      let settings = await GlobalSetting.findOne();
      if (!settings) {
        settings = await GlobalSetting.create({});
      } else {
        await ensureSidebarMenuDefaults(settings);
        await ensureDemoVideosDefaults(settings);
      }

      const platformTracking = await PlatformCapiService.getPlatformConfig();
      const metaPixel = platformTracking?.metaPixel;
      const publicMetaPixel = {
        enabled: Boolean(metaPixel?.enabled && metaPixel?.pixelId),
        pixelId: metaPixel?.enabled ? metaPixel?.pixelId || "" : "",
        capiEnabled: Boolean(metaPixel?.capiEnabled && metaPixel?.pixelId && metaPixel?.capiAccessTokenEncrypted),
        events: {
          PageView: metaPixel?.events?.PageView ?? true,
          ViewContent: metaPixel?.events?.ViewContent ?? true,
          CompleteRegistration: metaPixel?.events?.CompleteRegistration ?? true,
          StartTrial: metaPixel?.events?.StartTrial ?? true,
          InitiateCheckout: metaPixel?.events?.InitiateCheckout ?? true,
          Purchase: metaPixel?.events?.Purchase ?? true,
          Contact: metaPixel?.events?.Contact ?? true,
        },
      };

      return {
        platformName: settings.platformName,
        maintenanceMode: settings.maintenanceMode,
        allowRegistration: settings.allowRegistration,
        couriers: settings.couriers,
        sidebarMenu: settings.sidebarMenu,
        socialLinks: settings.socialLinks || {},
        demoVideosMasterEnabled: settings.demoVideosMasterEnabled ?? true,
        demoVideos: settings.demoVideos || [],
        metaPixel: publicMetaPixel,
        googleAnalytics: platformTracking?.googleAnalytics?.enabled
          ? platformTracking.googleAnalytics
          : { enabled: false, measurementId: "" },
        googleTagManager: platformTracking?.googleTagManager?.enabled
          ? platformTracking.googleTagManager
          : { enabled: false, containerId: "" },
        affiliateProgram: {
          programEnabled: settings.affiliateSettings?.programEnabled ?? true,
          allowAffiliateRegistration: settings.affiliateSettings?.allowAffiliateRegistration ?? true,
          maxAffiliates: settings.affiliateSettings?.maxAffiliates ?? 500,
          defaultCommissionRate: settings.affiliateSettings?.defaultCommissionRate ?? 30,
          commissionDurationMonths: settings.affiliateSettings?.commissionDurationMonths ?? 6,
          minimumWithdrawalAmount: settings.affiliateSettings?.minimumWithdrawalAmount ?? 100,
        },
      };
    },
    {
      group: 'other',
      ttlSeconds: CACHE_TTL.STORE_SETTINGS,
    }
  );

  res.locals.cacheStatus = hit ? 'HIT' : 'MISS';
  ApiResponse.sendSuccess(res, 200, "Public settings retrieved", publicData);
});

const getActiveStoresForSeo = asyncHandler(async (req: Request, res: Response) => {
  const stores = await Tenant.find({
    status: "active",
    isOnline: { $ne: false },
    isOnlineByAdmin: { $ne: false },
  })
    .select("name slug domain customDomain domainStatus logo updatedAt description")
    .sort({ updatedAt: -1 })
    .lean();

  ApiResponse.sendSuccess(res, 200, "Active stores retrieved for SEO sitemap", stores);
});

const getHealthStats = asyncHandler(async (req: Request, res: Response) => {
  const osUptime = os.uptime();
  const osDays = Math.floor(osUptime / (3600 * 24));
  const osHours = Math.floor((osUptime % (3600 * 24)) / 3600);
  const osMinutes = Math.floor((osUptime % 3600) / 60);

  const processUptimeRaw = process.uptime();
  const procDays = Math.floor(processUptimeRaw / (3600 * 24));
  const procHours = Math.floor((processUptimeRaw % (3600 * 24)) / 3600);
  const procMinutes = Math.floor((processUptimeRaw % 3600) / 60);

  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const memoryUsage = `${(usedMem / 1024 / 1024 / 1024).toFixed(2)} GB / ${(totalMem / 1024 / 1024 / 1024).toFixed(2)} GB`;
  const memoryPercent = Math.round((usedMem / totalMem) * 100);

  const cpus = os.cpus();
  const cpuModel = cpus[0]?.model || "Unknown";
  const cpuCores = cpus.length;

  const loadAvg = os.loadavg();

  const heap = process.memoryUsage();

  const nets = os.networkInterfaces();
  let ipAddress = "Unknown";
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        ipAddress = net.address;
        break;
      }
    }
    if (ipAddress !== "Unknown") break;
  }

  let diskStats = {
    totalGB: "0.00",
    freeGB: "0.00",
    usedGB: "0.00",
    total: "0.00 GB",
    free: "0.00 GB",
    used: "0.00 GB",
    percent: 0,
    text: "N/A",
  };

  try {
    if (typeof (fs as any).statfsSync === "function") {
      const stats = (fs as any).statfsSync(process.cwd());
      const bsize = BigInt(stats.bsize);
      const blocks = BigInt(stats.blocks);
      const bavail = BigInt(stats.bavail);

      const totalBytes = Number(bsize * blocks);
      const freeBytes = Number(bsize * bavail);
      const usedBytes = Math.max(0, totalBytes - freeBytes);

      const oneGB = 1024 * 1024 * 1024;
      const totalGB = (totalBytes / oneGB).toFixed(2);
      const freeGB = (freeBytes / oneGB).toFixed(2);
      const usedGB = (usedBytes / oneGB).toFixed(2);
      const diskPercent = totalBytes > 0 ? Math.round((usedBytes / totalBytes) * 100) : 0;

      diskStats = {
        totalGB,
        freeGB,
        usedGB,
        total: `${totalGB} GB`,
        free: `${freeGB} GB`,
        used: `${usedGB} GB`,
        percent: diskPercent,
        text: `${freeGB} GB Free / ${totalGB} GB Total`,
      };
    }
  } catch (err: any) {
    console.warn("[Health] Failed to get disk space:", err.message);
  }

  const data = {
    osUptime: `${osDays}d ${osHours}h ${osMinutes}m`,
    processUptime: `${procDays}d ${procHours}h ${procMinutes}m`,
    cpu: cpuModel,
    cpuCores: cpuCores,
    memory: memoryUsage,
    memoryPercent: memoryPercent,
    disk: diskStats,
    diskTotal: diskStats.total,
    diskFree: diskStats.free,
    diskUsed: diskStats.used,
    diskPercent: diskStats.percent,
    latency: "Real-time",
    os: `${os.type()} ${os.release()}`,
    arch: os.arch(),
    nodeVersion: process.version,
    loadAvg:
      os.platform() === "win32"
        ? "N/A"
        : `${(loadAvg[0] ?? 0).toFixed(2)}, ${(loadAvg[1] ?? 0).toFixed(2)}, ${(loadAvg[2] ?? 0).toFixed(2)}`,
    hostname: "********",
    heapUsed: `${(heap.heapUsed / 1024 / 1024).toFixed(2)} MB`,
    processRss: `${(heap.rss / 1024 / 1024).toFixed(2)} MB`,
    v8HeapLimit: `${(v8.getHeapStatistics().heap_size_limit / 1024 / 1024).toFixed(2)} MB`,
    processPid: process.pid,
    ipAddress: "***.***.***.***",
    externalMem: `${(heap.external / 1024 / 1024).toFixed(2)} MB`,
    arrayBuffers: `${(heap.arrayBuffers / 1024 / 1024).toFixed(2)} MB`,
    env: process.env.NODE_ENV || "development",
  };
  ApiResponse.sendSuccess(res, 200, "Health stats retrieved", data);
});

const getLogs = asyncHandler(async (req: Request, res: Response) => {
  // Simulated Server logs
  const data = [
    {
      timestamp: new Date().toISOString(),
      level: "INFO",
      message: "System initialized successfully.",
    },
    {
      timestamp: new Date(Date.now() - 5000).toISOString(),
      level: "WARN",
      message: "High memory usage detected.",
    },
    {
      timestamp: new Date(Date.now() - 15000).toISOString(),
      level: "INFO",
      message: "New tenant onboarded: Test Store",
    },
  ];
  ApiResponse.sendSuccess(res, 200, "Logs retrieved", data);
});

let secondaryDbConn: mongoose.Connection | null = null;
let secondaryConnFailedAt = 0;
let dbStatsRefreshInFlight: Promise<any> | null = null;

const withTimeout = <T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> => {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
};

const getSecondaryConnection = async (): Promise<mongoose.Connection | null> => {
  const backupMongoUri = config.database.backupUrl || process.env.BACKUP_DATABASE_URL;
  if (!backupMongoUri) return null;
  if (secondaryDbConn && secondaryDbConn.readyState === 1) {
    return secondaryDbConn;
  }
  // Avoid hammering an unreachable remote secondary cluster on consecutive requests
  if (Date.now() - secondaryConnFailedAt < 30_000) {
    return null;
  }
  try {
    secondaryDbConn = await mongoose.createConnection(backupMongoUri, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 3000,
      socketTimeoutMS: 3500,
    }).asPromise();
    return secondaryDbConn;
  } catch (err: any) {
    secondaryConnFailedAt = Date.now();
    console.warn("[Backup DB] Secondary cluster connection warning:", err?.message || err);
    return null;
  }
};

const computeAndCacheDatabaseStats = async (): Promise<any> => {
  if (dbStatsRefreshInFlight) return dbStatsRefreshInFlight;

  dbStatsRefreshInFlight = (async () => {
    try {
      const db = mongoose.connection.db;
      let primaryStats: any = {};
      let primaryCollections = 0;
      let rawCols: any[] = [];
      let rawBackupCols: any[] = [];
      let missingInBackup: string[] = [];
      let backupStats: any = {};
      let backupCollections = 0;

      const secondaryTask = withTimeout(
        (async () => {
          const conn = await getSecondaryConnection();
          if (!conn || !conn.db) return null;
          const [bStats, bCols] = await Promise.all([
            conn.db.command({ dbStats: 1 }),
            conn.db.listCollections({}, { nameOnly: true }).toArray(),
          ]);
          return { conn, bStats, bCols };
        })().catch((secErr: any) => {
          console.warn("[Backup DB Stats] Error querying secondary:", secErr.message);
          return null;
        }),
        2500,
        null,
      );

      const [primaryRes, secondaryRes] = await Promise.all([
        db
          ? Promise.all([
              db.command({ dbStats: 1 }),
              db.listCollections({}, { nameOnly: true }).toArray(),
            ]).catch((e: any) => {
              console.error("[Primary DB Stats] Error:", e.message);
              return null;
            })
          : Promise.resolve(null),
        secondaryTask,
      ]);

      if (primaryRes) {
        primaryStats = primaryRes[0] || {};
        rawCols = primaryRes[1] || [];
        primaryCollections = rawCols.filter((c: any) => !c.name.startsWith("system.")).length;
      }

      const secondaryConn = secondaryRes?.conn || null;
      if (secondaryRes) {
        backupStats = secondaryRes.bStats || {};
        rawBackupCols = secondaryRes.bCols || [];
        const primaryColls = rawCols
          .filter((c: any) => !c.name.startsWith("system."))
          .map((c: any) => c.name);
        const backupCollsSet = new Set(
          rawBackupCols
            .filter((c: any) => !c.name.startsWith("system."))
            .map((c: any) => c.name),
        );
        missingInBackup = primaryColls.filter((c: string) => !backupCollsSet.has(c));
        backupCollections = backupCollsSet.size;

        // Sync missing backuplogs collection asynchronously in background — never block GET
        if (missingInBackup.includes("backuplogs") && db && secondaryConn?.db) {
          const secDb = secondaryConn.db;
          setImmediate(async () => {
            try {
              const logs = await db.collection("backuplogs").find({}).limit(500).toArray();
              if (logs.length > 0) {
                const secColl = secDb.collection("backuplogs");
                await secColl.deleteMany({});
                await secColl.insertMany(logs, { ordered: false });
              }
            } catch {}
          });
        }
      }

      const primaryData = {
        status: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
        storage: primaryStats.dataSize
          ? `${(primaryStats.dataSize / 1024 / 1024).toFixed(2)} MB`
          : "Unknown",
        connections: mongoose.connection.readyState === 1 ? "Active" : "0",
        collections: primaryCollections,
        documents: primaryStats.objects || 0,
        cluster: "MongoDB Primary Replica",
      };

      const backupConnected = Boolean(secondaryConn && secondaryConn.readyState === 1);
      const isFullySynced = Boolean(
        backupConnected &&
          primaryStats.objects > 0 &&
          backupStats.objects === primaryStats.objects &&
          backupCollections === primaryCollections,
      );

      const backupData = {
        status: backupConnected ? "Connected" : "Disconnected",
        storage: backupStats.dataSize
          ? `${(backupStats.dataSize / 1024 / 1024).toFixed(2)} MB`
          : "0.00 MB",
        connections: backupConnected ? "Active" : "0",
        collections: backupCollections,
        documents: backupStats.objects || 0,
        cluster: secondaryConn?.name
          ? `MongoDB Secondary (${secondaryConn.name})`
          : "MongoDB Secondary Replica",
        isSynced: isFullySynced,
        syncDifference: (primaryStats.objects || 0) - (backupStats.objects || 0),
        missingCollections: missingInBackup,
      };

      const responseData = {
        ...primaryData,
        primary: primaryData,
        backup: backupData,
        backupDb: backupData,
      };

      await Promise.all([
        CacheService.set(CacheKeys.systemDatabaseStats(), responseData, {
          ttlSeconds: 120,
          group: "admin_dashboard",
        }),
        CacheService.set(CacheKeys.systemDatabaseStatsStale(), responseData, {
          ttlSeconds: 900,
          group: "admin_dashboard",
        }),
      ]);

      return responseData;
    } finally {
      dbStatsRefreshInFlight = null;
    }
  })();

  return dbStatsRefreshInFlight;
};

const getDatabaseStats = asyncHandler(async (req: Request, res: Response) => {
  if (req.query.refresh !== "true") {
    const fresh = await CacheService.get<any>(CacheKeys.systemDatabaseStats(), {
      group: "admin_dashboard",
    });
    if (fresh) {
      res.locals.cacheStatus = "HIT";
      return ApiResponse.sendSuccess(res, 200, "Database stats retrieved", fresh);
    }

    // Stale-While-Revalidate: return warm snapshot immediately and refresh in background
    const stale = await CacheService.get<any>(CacheKeys.systemDatabaseStatsStale(), {
      group: "admin_dashboard",
    });
    if (stale) {
      res.locals.cacheStatus = "HIT";
      void computeAndCacheDatabaseStats();
      return ApiResponse.sendSuccess(res, 200, "Database stats retrieved", stale);
    }
  }

  res.locals.cacheStatus = "MISS";
  const responseData = await computeAndCacheDatabaseStats();
  ApiResponse.sendSuccess(res, 200, "Database stats retrieved", responseData);
});

const getSecurityStats = asyncHandler(async (req: Request, res: Response) => {
  // Simulated Security stats
  const data = {
    status: "Secure",
    alerts: "0",
    failedLogins: "3",
  };
  ApiResponse.sendSuccess(res, 200, "Security stats retrieved", data);
});

const getSecurityLogs = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const search = (req.query.search as string) || "";

  const query: any = {};
  if (search.trim()) {
    query.$or = [
      { ipAddress: { $regex: search.trim(), $options: "i" } },
      { reason: { $regex: search.trim(), $options: "i" } },
      { incidentType: { $regex: search.trim(), $options: "i" } },
      { endpoint: { $regex: search.trim(), $options: "i" } },
      { requestedFrom: { $regex: search.trim(), $options: "i" } },
      { user: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const logs = await SecurityLog.find(query)
    .sort({ date: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await SecurityLog.countDocuments(query);

  ApiResponse.sendSuccess(res, 200, "Security logs retrieved", {
    logs,
    total,
    page,
    limit,
  });
});

let lastStaleAutoBlockedSweepAt = 0;
const STALE_AUTO_BLOCKED_SWEEP_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

const sweepStaleAutoBlockedIpsInBackground = () => {
  const now = Date.now();
  if (now - lastStaleAutoBlockedSweepAt < STALE_AUTO_BLOCKED_SWEEP_INTERVAL_MS) return;
  lastStaleAutoBlockedSweepAt = now;

  setImmediate(async () => {
    try {
      const autoBlocked = await BlockedIp.find({ type: "auto" })
        .select("_id ipAddress reason")
        .lean();
      const staleIpIds = autoBlocked
        .filter(
          (b) =>
            isInternalOrWhitelistedIp(b.ipAddress) ||
            (b.reason &&
              (b.reason.includes("Missing/Empty User-Agent") ||
                b.reason.includes("Direct Missing/Empty"))),
        )
        .map((b) => b._id);

      if (staleIpIds.length > 0) {
        await BlockedIp.deleteMany({ _id: { $in: staleIpIds } });
        await refreshBlockedIpsCache();
        await CacheService.bumpVersion(CacheKeys.systemBlockedIpsVersion());
      }
    } catch {}
  });
};

const getBlockedIps = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
  const search = ((req.query.search as string) || "").trim();

  // Periodically sweep legacy false auto-blocks in background without delaying GET responses
  sweepStaleAutoBlockedIpsInBackground();

  const ver = await CacheService.getVersion(CacheKeys.systemBlockedIpsVersion());
  const cacheKey = CacheKeys.systemBlockedIpsList(ver, { page, limit, search });

  const { value: payload, hit } = await CacheService.getOrSet(
    cacheKey,
    async () => {
      const query: any = {};
      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        query.$or = [
          { ipAddress: { $regex: escaped, $options: "i" } },
          { reason: { $regex: escaped, $options: "i" } },
        ];
      }

      const [ips, total] = await Promise.all([
        BlockedIp.find(query)
          .sort({ blockedAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        BlockedIp.countDocuments(query),
      ]);

      return {
        ips,
        total,
        page,
        limit,
      };
    },
    {
      group: "admin_dashboard",
      ttlSeconds: 45,
    },
  );

  res.locals.cacheStatus = hit ? "HIT" : "MISS";
  ApiResponse.sendSuccess(res, 200, "Blocked IPs retrieved", payload);
});

const blockIp = asyncHandler(async (req: Request, res: Response) => {
  const { ipAddress, reason } = req.body;
  if (!ipAddress || !reason) {
    return ApiResponse.sendError(
      res,
      400,
      "IP Address and reason are required",
    );
  }

  const existing = await BlockedIp.findOne({ ipAddress: ipAddress as string }).select("_id").lean();
  if (existing) {
    return ApiResponse.sendError(res, 400, "IP is already blocked");
  }

  await BlockedIp.create({ ipAddress, reason, type: "manual" });
  addIpToBlockedCache(ipAddress as string);
  ApiResponse.sendSuccess(res, 201, "IP blocked successfully", null);
});

const unblockIp = asyncHandler(async (req: Request, res: Response) => {
  const { ip } = req.params;
  const deleted = await BlockedIp.findOneAndDelete({ ipAddress: ip as string });

  if (!deleted) {
    return ApiResponse.sendError(res, 404, "Blocked IP not found");
  }

  // Immediately remove from in-memory cache as well
  unblockIpFromCache(ip as string);

  ApiResponse.sendSuccess(res, 200, "IP unblocked successfully", null);
});

const syncIpCache = asyncHandler(async (req: Request, res: Response) => {
  // 1. Purge legacy auto-blocked Cloudflare, loopback, internal, or false direct CLI blocked IPs
  const allBlocked = await BlockedIp.find({ type: "auto" });
  const staleIpIds = allBlocked
    .filter((b) =>
      isInternalOrWhitelistedIp(b.ipAddress) ||
      (b.reason && (b.reason.includes("Missing/Empty User-Agent") || b.reason.includes("Direct Missing/Empty")))
    )
    .map((b) => b._id);
  if (staleIpIds.length > 0) {
    await BlockedIp.deleteMany({ _id: { $in: staleIpIds } });
  }

  // 2. Purge legacy Security Logs recorded under Cloudflare proxy node IPs
  const allSecurityLogs = await SecurityLog.find();
  const cloudflareLogIds = allSecurityLogs
    .filter((l) => isCloudflareProxyIp(l.ipAddress))
    .map((l) => l._id);
  if (cloudflareLogIds.length > 0) {
    await SecurityLog.deleteMany({ _id: { $in: cloudflareLogIds } });
  }

  // 3. Purge legacy Visitor Logs recorded under Cloudflare proxy node IPs
  const allVisitorLogs = await VisitorLog.find();
  const cloudflareVisitorLogIds = allVisitorLogs
    .filter((v) => isCloudflareProxyIp(v.ipAddress))
    .map((v) => v._id);
  if (cloudflareVisitorLogIds.length > 0) {
    await VisitorLog.deleteMany({ _id: { $in: cloudflareVisitorLogIds } });
  }

  // 4. Purge invalid SSR/node server visitor logs
  const invalidSsrVisitorLogs = await VisitorLog.deleteMany({
    $or: [
      { storeName: "backapi.masheco.com" },
      { storeName: "adminsec.masheco.com" },
      { userAgent: /^node/i },
      { userAgent: "node" },
      { userAgent: /^axios/i },
    ],
  });

  // 5. Purge logs older than 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const expiredSecurityLogs = await SecurityLog.deleteMany({
    date: { $lt: thirtyDaysAgo },
  });
  const expiredVisitorLogs = await VisitorLog.deleteMany({
    accessedAt: { $lt: thirtyDaysAgo },
  });

  // 6. Refresh in-memory blocked IP set immediately
  await refreshBlockedIpsCache();
  await CacheService.bumpVersion(CacheKeys.systemBlockedIpsVersion());

  ApiResponse.sendSuccess(
    res,
    200,
    `IP Cache synced. Purged ${staleIpIds.length} stale/whitelisted IPs, ${invalidSsrVisitorLogs.deletedCount} SSR node visitor logs, and ${expiredSecurityLogs.deletedCount + expiredVisitorLogs.deletedCount} logs older than 30 days.`,
    null,
  );
});

const getVisitorLogs = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const search = (req.query.search as string) || "";

  // Strict filter: Exclude backend infrastructure domains, internal Node SSR calls, and proxy node IPs
  const filterConditions: any[] = [
    {
      storeName: {
        $nin: [
          "backapi.masheco.com",
          "adminsec.masheco.com",
          "localhost:8000",
          "127.0.0.1:8000",
        ],
      },
    },
    { userAgent: { $not: /^node/i } },
    { userAgent: { $not: /^axios/i } },
    { ipAddress: { $not: /^2a02:/i } },
    { ipAddress: { $not: /^2606:/i } },
  ];

  if (search.trim()) {
    filterConditions.push({
      $or: [
        { ipAddress: { $regex: search.trim(), $options: "i" } },
        { storeName: { $regex: search.trim(), $options: "i" } },
        { ownerName: { $regex: search.trim(), $options: "i" } },
        { role: { $regex: search.trim(), $options: "i" } },
        { userAgent: { $regex: search.trim(), $options: "i" } },
      ],
    });
  }

  const query = { $and: filterConditions };

  const logs = await VisitorLog.find(query)
    .sort({ accessedAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await VisitorLog.countDocuments(query);

  ApiResponse.sendSuccess(res, 200, "Visitor logs retrieved", {
    logs,
    total,
    page,
    limit,
  });
});

const createVisitorLog = asyncHandler(async (req: Request, res: Response) => {
  const { role, storeName, ownerName } = req.body;
  const userAgent = req.headers["user-agent"] || "Unknown";

  // Do not record visitor logs for Node SSR calls or backend API domains
  if (
    /^node/i.test(userAgent) ||
    /^axios/i.test(userAgent) ||
    storeName === "backapi.masheco.com"
  ) {
    return ApiResponse.sendSuccess(res, 200, "Ignored SSR call", null);
  }

  const ipAddress = getClientIp(req);

  const visitorLog = await VisitorLog.create({
    role: role || "Merchant",
    storeName:
      storeName && storeName !== "backapi.masheco.com"
        ? storeName
        : "Web Store",
    ownerName: ownerName || "Storefront Visitor",
    ipAddress,
    userAgent,
  });

  ApiResponse.sendSuccess(res, 201, "Visitor log recorded", visitorLog);
});

const clearVisitorLogs = asyncHandler(async (req: Request, res: Response) => {
  await VisitorLog.deleteMany({});
  ApiResponse.sendSuccess(
    res,
    200,
    "All visitor logs cleared successfully",
    null,
  );
});

const syncDatabaseData = asyncHandler(async (req: Request, res: Response) => {
  const actorId = (req as any).user?._id ? String((req as any).user._id) : null;
  const result = await runBackup("manual", actorId);
  if (result && !result.success) {
    ApiResponse.sendSuccess(res, 200, result.message || "Sync bypassed due to safety checks", result);
  } else {
    ApiResponse.sendSuccess(res, 200, "Database synchronized and backup created successfully", result);
  }
});

const getBackupLogs = asyncHandler(async (req: Request, res: Response) => {
  const result = await BackupLogModel.find().sort({ timestamp: -1 }).limit(100);
  ApiResponse.sendSuccess(res, 200, "Backup history logs fetched successfully", result);
});

const getBackupFiles = asyncHandler(async (req: Request, res: Response) => {
  const backupsDir = path.join(process.cwd(), "backups");
  if (!fs.existsSync(backupsDir)) {
    return ApiResponse.sendSuccess(res, 200, "Backup files fetched successfully", []);
  }
  const files = fs.readdirSync(backupsDir).filter((f) => f.endsWith(".json.gz") || f.endsWith(".gz"));
  const fileList = files.map((filename) => {
    const filePath = path.join(backupsDir, filename);
    const stats = fs.statSync(filePath);
    return {
      filename,
      sizeBytes: stats.size,
      sizeKB: (stats.size / 1024).toFixed(2),
      sizeMB: (stats.size / (1024 * 1024)).toFixed(2),
      createdAt: stats.mtime,
    };
  });
  fileList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  ApiResponse.sendSuccess(res, 200, "Backup files fetched successfully", fileList);
});

const downloadBackupFile = asyncHandler(async (req: Request, res: Response) => {
  const { filename } = req.params;
  if (
    !filename ||
    typeof filename !== "string" ||
    filename.includes("..") ||
    filename.includes("/") ||
    filename.includes("\\") ||
    !filename.endsWith(".gz")
  ) {
    res.status(400).json({ status: "error", message: "Invalid backup filename" });
    return;
  }
  const backupsDir = path.join(process.cwd(), "backups");
  const filePath = path.join(backupsDir, filename);

  if (!fs.existsSync(filePath)) {
    res.status(404).json({ status: "error", message: "Backup file not found on server disk" });
    return;
  }

  res.download(filePath, filename, (err) => {
    if (err) {
      console.error("[Backup Download] Error sending file:", err);
    }
  });
});

export const SystemController = {
  getGlobalSettings,
  updateGlobalSettings,
  getThemePreviews,
  getHealthStats,
  getLogs,
  getDatabaseStats,
  getSecurityStats,
  getSecurityLogs,
  getBlockedIps,
  blockIp,
  unblockIp,
  syncIpCache,
  getVisitorLogs,
  createVisitorLog,
  clearVisitorLogs,
  getPublicSettings,
  getActiveStoresForSeo,
  syncDatabaseData,
  getBackupLogs,
  getBackupFiles,
  downloadBackupFile,
};
