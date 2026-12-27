import { AnalyticsService } from './analytics.service';
import { Request, Response } from "express";
import { Order } from "../order/order.model";
import { Customer } from "../customer/customer.model";
import { StoreVisit } from "./storeVisit.model";
import { StoreDailyAnalytics } from "./analytics.model";
import { VisitorLog } from "../system/security.model";
import { Tenant } from "../tenant/tenant.model";
import { getClientIp, isCloudflareProxyIp } from "../../utils/ipHelper";
import { canCallIpApi } from "../../middleware/visitorTracking.middleware";
import ApiResponse from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { CacheService } from "../../services/cache/cache.service";
import { CacheKeys } from "../../services/cache/cache.keys";
import { CACHE_TTL } from "../../services/cache/cache.ttl";
import { Product } from "../product/product.model";
import { Category } from "../category/category.model";
import { Theme } from "../theme/theme.model";
import { SubscriptionService } from "../subscription/subscription.service";
const mongoose = require("mongoose");
let previousSystemLoadSample: number | null = null;

const recordVisit = asyncHandler(async (req: Request, res: Response) => {
  const { tenantId, sessionId } = req.body;
  if (!tenantId || !sessionId) {
    return ApiResponse.sendError(res, 400, "Missing required fields");
  }

  const ip = getClientIp(req);
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const cfCountry = req.headers['cf-ipcountry'] as string | undefined;

  // Respond immediately; process DB writes & geo lookup in background
  ApiResponse.sendSuccess(res, 200, "Visit recorded");

  setImmediate(async () => {
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const existingVisit = await StoreVisit.findOne({
        tenantId,
        sessionId,
        createdAt: { $gte: startOfDay },
      }).select('_id').lean();

      if (!existingVisit) {
        await StoreVisit.create({ tenantId, sessionId });

        if (mongoose.Types.ObjectId.isValid(tenantId)) {
          const now = new Date();
          const dateStr = now.toISOString().split('T')[0] || '';
          await StoreDailyAnalytics.updateOne(
            { tenantId: new mongoose.Types.ObjectId(tenantId), dateStr },
            { $inc: { visits: 1 } },
            { upsert: true }
          );
        }
      }

      const userAgentLower = userAgent.toLowerCase();
      if (!isCloudflareProxyIp(ip) && !userAgentLower.includes('bot') && !userAgentLower.includes('crawler')) {
        const tenant = await Tenant.findById(tenantId).select('name slug customDomain domain ownerName').lean();
        if (tenant) {
          const storeName = tenant.name || tenant.customDomain || tenant.domain || `${tenant.slug}.masheco.com`;
          const ownerName = (tenant as any).ownerName || tenant.name || 'Storefront Visitor';
          let location = 'Unknown';

          if (canCallIpApi()) {
            try {
              const controller = new AbortController();
              const timeout = setTimeout(() => controller.abort(), 3000);
              const response = await fetch(
                `http://ip-api.com/json/${ip}?fields=status,country,regionName,city,zip,isp`,
                { signal: controller.signal }
              );
              clearTimeout(timeout);

              if (response.ok) {
                const data: any = await response.json();
                if (data.status === 'success') {
                  const parts: string[] = [];
                  if (data.city) parts.push(data.city);
                  if (data.regionName && data.regionName !== data.city) parts.push(data.regionName);
                  if (data.country) parts.push(data.country);
                  let loc = parts.join(', ');
                  if (data.zip) loc += ` - ${data.zip}`;
                  if (data.isp) loc += ` (ISP: ${data.isp})`;
                  if (loc) location = loc;
                }
              }
            } catch (_e) {}
          }

          if (location === 'Unknown' && cfCountry && cfCountry !== 'XX') {
            location = cfCountry;
          }

          await VisitorLog.create({
            role: 'Customer',
            ipAddress: ip,
            userAgent,
            storeName,
            ownerName,
            location,
          });
        }
      }
    } catch (err) {
      console.error('Background recordVisit error:', err);
    }
  });
});

const getDashboardStats = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const days = parseInt(req.query.days as string) || 30;
  const cacheKey = CacheKeys.merchantDashboardStats(String(tenantId), days);
  const cached = await CacheService.get<any>(cacheKey, { group: 'merchant_dashboard' });
  if (cached) {
    res.locals.cacheStatus = 'HIT';
    return ApiResponse.sendSuccess(res, 200, "Dashboard stats retrieved", cached);
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const tenantObjId = new mongoose.Types.ObjectId(tenantId);

  const { Product } = require("../product/product.model");
  const { Category } = require("../category/category.model");

  const [
    totalOrders,
    totalCustomers,
    revenueResult,
    totalVisits,
    orders,
    todayRevenueResult,
    topProducts,
    salesByCategoryAgg,
    recentOrders,
    orderStatusAgg,
    topCustomers,
  ] = await Promise.all([
    Order.countDocuments({ tenantId, createdAt: { $gte: startDate } }),
    Customer.countDocuments({ tenantId }),
    Order.aggregate([
      { $match: { tenantId: tenantObjId, createdAt: { $gte: startDate }, status: "delivered" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } },
    ]),
    StoreVisit.countDocuments({ tenantId, createdAt: { $gte: startDate } }),
    Order.find({ tenantId, createdAt: { $gte: startDate } })
      .select("createdAt status totalPrice")
      .sort({ createdAt: 1 })
      .lean(),
    Order.aggregate([
      { $match: { tenantId: tenantObjId, createdAt: { $gte: startOfToday }, status: "delivered" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } },
    ]),
    Product.find({ tenantId })
      .sort({ salesCount: -1 })
      .limit(5)
      .select("title name salesCount discountedPrice price images image")
      .lean(),
    Product.aggregate([
      { $match: { tenantId: tenantObjId } },
      { $group: { _id: "$categoryId", sales: { $sum: "$salesCount" } } },
    ]),
    Order.find({ tenantId }).sort({ createdAt: -1 }).limit(5).lean(),
    Order.aggregate([
      { $match: { tenantId: tenantObjId, createdAt: { $gte: startDate } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { tenantId: tenantObjId, createdAt: { $gte: startDate }, status: "delivered" } },
      {
        $group: {
          _id: "$customerPhone",
          name: { $first: "$customerName" },
          totalSpent: { $sum: "$totalPrice" },
          ordersCount: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;
  let conversionRate = 0;
  if (totalVisits > 0) {
    conversionRate = parseFloat(((totalOrders / totalVisits) * 100).toFixed(2));
    if (conversionRate > 100) conversionRate = 100;
  }

  const chartDataMap: Record<string, { name: string; revenue: number; orders: number }> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr =
      days <= 30
        ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    if (!chartDataMap[dateStr]) {
      chartDataMap[dateStr] = { name: dateStr, revenue: 0, orders: 0 };
    }
  }

  orders.forEach((order: any) => {
    const dateStr =
      days <= 30
        ? new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" });

    let currentData = chartDataMap[dateStr];
    if (!currentData) {
      currentData = { name: dateStr, revenue: 0, orders: 0 };
      chartDataMap[dateStr] = currentData;
    }
    currentData.orders += 1;
    if (order.status?.toLowerCase() === "delivered") {
      currentData.revenue += order.totalPrice;
    }
  });

  const chartData = Object.values(chartDataMap);
  const todaySales = todayRevenueResult.length > 0 ? todayRevenueResult[0].totalRevenue : 0;

  const categoryIds = salesByCategoryAgg.map((s: any) => s._id).filter(Boolean);
  const categories = categoryIds.length > 0
    ? await Category.find({ _id: { $in: categoryIds } }).select("_id name").lean()
    : [];
  const salesByCategory = salesByCategoryAgg
    .map((s: any) => {
      const cat = categories.find((c: any) => c._id.toString() === s._id?.toString());
      return { name: cat ? cat.name : "Uncategorized", value: s.sales };
    })
    .filter((s: any) => s.value > 0);

  const finalSalesByCategory =
    salesByCategory.length > 0 ? salesByCategory : [{ name: "No Sales", value: 1 }];

  const allStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  const orderStatusBreakdown = allStatuses.map((status) => {
    const found = orderStatusAgg.find((s) => (s._id || "pending").toLowerCase() === status);
    return { name: status, value: found ? found.count : 0 };
  });

  const deliveredStatusObj = orderStatusAgg.find((s) => (s._id || "pending").toLowerCase() === "delivered");
  const deliveredOrdersCount = deliveredStatusObj ? deliveredStatusObj.count : 0;
  const averageOrderValue = deliveredOrdersCount > 0 ? totalRevenue / deliveredOrdersCount : 0;

  const responsePayload = {
    totalOrders,
    totalCustomers,
    totalRevenue,
    chartData,
    conversionRate,
    totalVisits,
    todaySales,
    topProducts,
    salesByCategory: finalSalesByCategory,
    recentOrders,
    orderStatusBreakdown,
    averageOrderValue,
    topCustomers,
  };

  await CacheService.set(cacheKey, responsePayload, {
    ttlSeconds: CACHE_TTL.DASHBOARD,
    group: 'merchant_dashboard',
  });
  res.locals.cacheStatus = 'MISS';
  ApiResponse.sendSuccess(res, 200, "Dashboard stats retrieved", responsePayload);
});

const refreshingSummaryKeys = new Set<string>();

const computeDashboardSummary = async (tenantId: string, days: number) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const tenantObjId = new mongoose.Types.ObjectId(tenantId);

  // Run all independent indexed queries in parallel
  const [
    storeInfo,
    themeInfo,
    totalOrders,
    totalCustomers,
    revenueResult,
    recentOrders,
    subscription,
    productStatusAgg,
    topProducts,
    categoryStatusAgg,
    totalVisits,
  ] = await Promise.all([
    Tenant.findById(tenantId)
      .select("name slug logo customDomain contactPhone contactEmail settings showDemoSeed")
      .lean(),
    Theme.findOne({ tenantId })
      .select("themeId primaryColor banner footer shippingZones defaultShippingCost")
      .lean(),
    Order.countDocuments({ tenantId: tenantObjId, createdAt: { $gte: startDate } }),
    Customer.countDocuments({ tenantId: tenantObjId }),
    // Exact lowercase enum match uses compound index { tenantId: 1, status: 1, createdAt: -1 }
    Order.aggregate([
      {
        $match: {
          tenantId: tenantObjId,
          status: "delivered",
          createdAt: { $gte: startDate },
        },
      },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } },
    ]),
    Order.find({ tenantId: tenantObjId })
      .select("orderId customerName customerPhone totalPrice status paymentStatus orderSource createdAt items.title items.quantity")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    SubscriptionService.getTenantSubscription(String(tenantId)),
    Product.aggregate([
      { $match: { tenantId: tenantObjId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Product.find({ tenantId: tenantObjId })
      .sort({ salesCount: -1 })
      .limit(4)
      .select("title name slug salesCount discountedPrice originalPrice price images stock status")
      .lean(),
    Category.aggregate([
      { $match: { tenantId: tenantObjId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    StoreVisit.countDocuments({ tenantId: tenantObjId, createdAt: { $gte: startDate } }),
  ]);

  const totalRevenue =
    revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

  let conversionRate = 0;
  if (totalVisits > 0) {
    conversionRate = parseFloat(
      ((totalOrders / totalVisits) * 100).toFixed(2),
    );
    if (conversionRate > 100) conversionRate = 100;
  }

  // Calculate product & category stats from index-covered group counts
  let totalProds = 0;
  let draftProds = 0;
  for (const row of productStatusAgg) {
    const cnt = Number(row.count) || 0;
    totalProds += cnt;
    if (row._id === "DRAFT") draftProds += cnt;
  }

  let totalCats = 0;
  let inactiveCats = 0;
  for (const row of categoryStatusAgg) {
    const cnt = Number(row.count) || 0;
    totalCats += cnt;
    if (row._id === "INACTIVE") inactiveCats += cnt;
  }

  const categoryStats = {
    total: totalCats,
    active: totalCats - inactiveCats,
    inactive: inactiveCats,
  };

  const productStats = {
    total: totalProds,
    active: totalProds - draftProds,
    inactive: draftProds,
  };

  // Calculate Store Setup & Visual Polish Score
  const hasLogo = Boolean(storeInfo?.logo);
  const hasProducts = (totalProds - draftProds) >= 1;
  const hasBanner = Boolean(
    (themeInfo?.banner?.images && themeInfo.banner.images.length > 0) ||
    themeInfo?.banner?.image?.secure_url
  );
  const hasCategories = totalCats >= 1;
  const hasShipping = Boolean(
    (themeInfo?.shippingZones && themeInfo.shippingZones.length > 0) ||
    (typeof themeInfo?.defaultShippingCost === "number" && themeInfo.defaultShippingCost > 0)
  );
  const hasPolicies = Boolean(
    themeInfo?.footer?.policies?.returnPolicy ||
    themeInfo?.footer?.policies?.termsAndConditions
  );
  const hasContact = Boolean(
    storeInfo?.contactPhone ||
    themeInfo?.footer?.contactInfo?.phone ||
    storeInfo?.contactEmail
  );
  const hasCustomDomain = Boolean(storeInfo?.customDomain);

  const setupSteps = [
    {
      id: "logo",
      title: "Store Brand Logo",
      titleBn: "স্টোরের লোগো আপলোড",
      description: "Add a crisp, high-resolution logo to build brand trust and look professional.",
      category: "appearance",
      completed: hasLogo,
      isOptional: false,
      link: "/dashboard/profile#store-logo-section",
      weight: 15,
    },
    {
      id: "banner",
      title: "Hero Banner & Aesthetic Theme",
      titleBn: "হিরো ব্যানার ও সুন্দর ডিজাইন",
      description: "Upload eye-catching storefront banners and set your theme primary color.",
      category: "appearance",
      completed: hasBanner,
      isOptional: false,
      link: "/dashboard/themes?tab=banner",
      weight: 20,
    },
    {
      id: "products",
      title: "Products in Catalog",
      titleBn: "ক্যাটালগে সক্রিয় পণ্য যোগ",
      description: "Add active products with rich photos, detailed descriptions, and prices.",
      category: "catalog",
      completed: hasProducts,
      isOptional: false,
      link: "/dashboard/products",
      weight: 20,
    },
    {
      id: "categories",
      title: "Product Categories",
      titleBn: "ক্যাটাগরি সাজানো",
      description: "Organize items into clear collections so shoppers can browse easily.",
      category: "catalog",
      completed: hasCategories,
      isOptional: false,
      link: "/dashboard/categories",
      weight: 15,
    },
    {
      id: "shipping",
      title: "Delivery Charges & Shipping Zones",
      titleBn: "ডেলিভারি চার্জ নির্ধারণ",
      description: "Specify delivery costs for inside and outside your main delivery city.",
      category: "operations",
      completed: hasShipping,
      isOptional: false,
      link: "/dashboard/themes?tab=shipping",
      weight: 10,
    },
    {
      id: "contact",
      title: "Customer Hotline & Contact Info",
      titleBn: "হটলাইন ও যোগাযোগ তথ্য",
      description: "Add official phone number and address so customers can reach you.",
      category: "trust",
      completed: hasContact,
      isOptional: false,
      link: "/dashboard/profile#customer-support-section",
      weight: 10,
    },
    {
      id: "policies",
      title: "Return & Exchange Policy",
      titleBn: "রিটার্ন ও এক্সচেঞ্জ পলিসি",
      description: "Give buyers confidence by explaining how returns and refunds work.",
      category: "trust",
      completed: hasPolicies,
      isOptional: false,
      link: "/dashboard/themes?tab=footer&policy=returnPolicy",
      weight: 10,
    },
    {
      id: "domain",
      title: "Custom Domain Connection",
      titleBn: "নিজস্ব কাস্টম ডোমেইন (ঐচ্ছিক)",
      description: "Connect your custom .com or .tech domain to enhance credibility (Optional).",
      category: "branding",
      completed: hasCustomDomain,
      isOptional: true,
      link: "/dashboard/domain",
      weight: 0,
    },
  ];

  const requiredSteps = setupSteps.filter((s) => !s.isOptional);
  const completedRequiredWeight = requiredSteps.reduce(
    (acc, s) => acc + (s.completed ? s.weight : 0),
    0
  );
  const storeSetupScore = Math.min(100, Math.round(completedRequiredWeight));
  const completedStepsCount = setupSteps.filter((s) => s.completed).length;

  const storeSetup = {
    score: storeSetupScore,
    completedCount: completedStepsCount,
    totalCount: setupSteps.length,
    requiredCompletedCount: requiredSteps.filter((s) => s.completed).length,
    requiredTotalCount: requiredSteps.length,
    steps: setupSteps,
  };

  return {
    store: storeInfo,
    stats: {
      totalRevenue,
      totalOrders,
      totalCustomers,
      conversionRate,
      totalVisits,
    },
    recentOrders,
    subscription,
    productStats,
    topProducts,
    categoryStats,
    storeSetup,
  };
};

const getDashboardSummary = asyncHandler(
  async (req: Request, res: Response) => {
    const tenantId = String((req as any).user.tenantId);
    const days = parseInt(req.query.days as string) || 7;
    const freshKey = CacheKeys.merchantDashboardSummary(tenantId, days);
    const staleKey = CacheKeys.merchantDashboardSummaryStale(tenantId, days);

    const freshCached = await CacheService.get<any>(freshKey, { group: "merchant_dashboard" });
    if (freshCached) {
      res.locals.cacheStatus = "HIT";
      return ApiResponse.sendSuccess(res, 200, "Dashboard summary retrieved", freshCached);
    }

    // Stale-While-Revalidate: serve recent snapshot (< 5 min old) immediately and refresh asynchronously
    const staleCached = await CacheService.get<any>(staleKey, { group: "merchant_dashboard" });
    if (staleCached) {
      res.locals.cacheStatus = "STALE";
      ApiResponse.sendSuccess(res, 200, "Dashboard summary retrieved", staleCached);

      if (!refreshingSummaryKeys.has(freshKey)) {
        refreshingSummaryKeys.add(freshKey);
        setImmediate(async () => {
          try {
            const refreshed = await computeDashboardSummary(tenantId, days);
            await Promise.all([
              CacheService.set(freshKey, refreshed, {
                group: "merchant_dashboard",
                ttlSeconds: CACHE_TTL.DASHBOARD,
              }),
              CacheService.set(staleKey, refreshed, {
                group: "merchant_dashboard",
                ttlSeconds: 300,
              }),
            ]);
          } catch (err) {
            console.error("Background dashboard summary refresh failed:", err);
          } finally {
            refreshingSummaryKeys.delete(freshKey);
          }
        });
      }
      return;
    }

    const { value: summary } = await CacheService.getOrSet(
      freshKey,
      async () => {
        const computed = await computeDashboardSummary(tenantId, days);
        void CacheService.set(staleKey, computed, {
          group: "merchant_dashboard",
          ttlSeconds: 300,
        });
        return computed;
      },
      {
        group: "merchant_dashboard",
        ttlSeconds: CACHE_TTL.DASHBOARD,
      }
    );

    res.locals.cacheStatus = "MISS";
    ApiResponse.sendSuccess(res, 200, "Dashboard summary retrieved", summary);
  },
);

const getSuperAdminStats = asyncHandler(async (req: Request, res: Response) => {
  const { Tenant } = require("../tenant/tenant.model");
  const { Subscription } = require("../subscription/subscription.model");
  const os = require("os");

  const totalTenants = await Tenant.countDocuments();

  // Fetch ALL subscriptions for history and sales calculations
  const allSubscriptions = await Subscription.find({})
    .populate("packageId")
    .populate("tenantId", "name isPlatformDemo")
    .populate("purchasedAddons.addonId", "name price slug");

  const isFreeCreditAddon = (pa: any, sub: any): boolean => {
    // During a free trial, all allocated addons are 100% free credits
    if (sub.isTrial) return true;

    const slug = (pa.addonId?.slug || "").toLowerCase();
    const name = (pa.addonId?.name || "").toLowerCase();

    // Courier Automation and Abandoned Checkout are free credits included with packages
    const isPackageFreeAddon =
      slug === "courier_automation" ||
      slug === "courier-automation" ||
      slug === "abandoned_checkout" ||
      slug === "abandoned-checkout" ||
      name.includes("courier automation") ||
      name.includes("abandoned checkout");

    // Free credits included with the package have paidLimit <= 0
    return isPackageFreeAddon && (!pa.paidLimit || pa.paidLimit <= 0);
  };

  const activeSubscriptions = allSubscriptions.filter(
    (sub: any) => sub.status === "active",
  );

  const activePackages = activeSubscriptions.length;
  const monthlyMRR = activeSubscriptions.reduce((acc: number, sub: any) => {
    if (sub.tenantId?.isPlatformDemo) return acc;
    let addonTotal = 0;
    if (!sub.isTrial && sub.purchasedAddons && sub.purchasedAddons.length > 0) {
      sub.purchasedAddons.forEach((pa: any) => {
        if (pa.status === "active" && pa.addonId) {
          if (isFreeCreditAddon(pa, sub)) return;
          addonTotal += pa.addonId.price || 0;
        }
      });
    }
    const pkgPrice = sub.isTrial ? 0 : (sub.paidAmount ?? sub.packageId?.price ?? 0);
    return acc + pkgPrice + addonTotal;
  }, 0);

  // Calculate Historical Sales
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let monthlySales = 0;
  let yearlySales = 0;
  let totalSales = 0;

  const transactions = allSubscriptions
    .map((sub: any) => {
      let addonPrice = 0;
      let addonNames: string[] = [];

      if (sub.purchasedAddons && sub.purchasedAddons.length > 0) {
        sub.purchasedAddons.forEach((pa: any) => {
          if (pa.status === "active" && pa.addonId) {
            addonNames.push(pa.addonId.name);

            // Free trial and package-included free credits do not add price
            if (isFreeCreditAddon(pa, sub)) return;

            addonPrice += pa.addonId.price || 0;
          }
        });
      }

      let packagePrice = 0;
      // Assume revenue is generated only if not a trial and status is active or expired
      if (
        !sub.isTrial &&
        (sub.status === "active" || sub.status === "expired")
      ) {
        packagePrice = sub.paidAmount ?? sub.packageId?.price ?? 0;
      }

      const isDemoTenant = Boolean(sub.tenantId?.isPlatformDemo);
      const price = isDemoTenant || sub.isTrial || sub.status === "cancelled" ? 0 : (packagePrice + addonPrice);
      const subDate = new Date(sub.createdAt);

      totalSales += price;

      if (subDate.getFullYear() === currentYear) {
        yearlySales += price;
        if (subDate.getMonth() === currentMonth) {
          monthlySales += price;
        }
      }

      return {
        id: sub._id,
        tenantName: sub.tenantId?.name || "Unknown",
        packageName: sub.isTrial ? "Free tier" : (sub.packageId?.name || "Free tier"),
        addons: addonNames.join(", "),
        amount: price,
        status: sub.status,
        date: sub.createdAt,
      };
    })
    .sort(
      (a: any, b: any) =>
        new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

  // Since os.loadavg() is often 0 on Windows, we'll use memory usage for a realistic cross-platform load metric
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const systemLoad = Math.round((usedMem / totalMem) * 100);
  const usedMemGB = (usedMem / (1024 * 1024 * 1024)).toFixed(1);
  const totalMemGB = (totalMem / (1024 * 1024 * 1024)).toFixed(1);

  let systemLoadDiffPct = 0;
  if (previousSystemLoadSample !== null && previousSystemLoadSample > 0) {
    systemLoadDiffPct = Math.round(((systemLoad - previousSystemLoadSample) / previousSystemLoadSample) * 100);
  }
  previousSystemLoadSample = systemLoad;

  // Real month-over-month comparisons
  const currentMonthStart = new Date(currentYear, currentMonth, 1);
  const prevMonthStart = new Date(currentYear, currentMonth - 1, 1);

  const [currentMonthTenants, prevMonthTenants] = await Promise.all([
    Tenant.countDocuments({ createdAt: { $gte: currentMonthStart } }),
    Tenant.countDocuments({ createdAt: { $gte: prevMonthStart, $lt: currentMonthStart } }),
  ]);

  const calcTrend = (curr: number, prev: number) => {
    if (prev === 0) {
      return {
        label: curr > 0 ? `+${curr} this mo` : "0%",
        up: curr >= 0,
      };
    }
    const pct = Math.round(((curr - prev) / prev) * 100);
    return {
      label: `${Math.abs(pct)}%`,
      up: pct >= 0,
    };
  };

  const currentMonthActiveSubs = activeSubscriptions.filter(
    (sub: any) => new Date(sub.createdAt) >= currentMonthStart,
  ).length;
  const prevMonthActiveSubs = allSubscriptions.filter((sub: any) => {
    const d = new Date(sub.createdAt);
    return d >= prevMonthStart && d < currentMonthStart && sub.status !== "cancelled";
  }).length;

  let prevMonthSales = 0;
  transactions.forEach((tx: any) => {
    const d = new Date(tx.date);
    if (d >= prevMonthStart && d < currentMonthStart) {
      prevMonthSales += tx.amount || 0;
    }
  });

  // Real 7-month revenue chart data from actual subscription transactions
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    const monthTotal = transactions.reduce((sum: number, tx: any) => {
      const td = new Date(tx.date);
      if (td.getMonth() === m && td.getFullYear() === y) {
        return sum + (tx.amount || 0);
      }
      return sum;
    }, 0);
    chartData.push({
      name: monthNames[m],
      revenue: parseFloat(monthTotal.toFixed(2)),
    });
  }

  ApiResponse.sendSuccess(res, 200, "Super admin stats retrieved", {
    totalTenants,
    activePackages,
    monthlyMRR,
    systemLoad: `${systemLoad}%`,
    monthlySales: parseFloat(monthlySales.toFixed(2)),
    yearlySales: parseFloat(yearlySales.toFixed(2)),
    totalSales: parseFloat(totalSales.toFixed(2)),
    trends: {
      tenants: calcTrend(currentMonthTenants, prevMonthTenants),
      packages: calcTrend(currentMonthActiveSubs, prevMonthActiveSubs),
      mrr: calcTrend(monthlySales, prevMonthSales),
      systemLoad: {
        label: `${Math.abs(systemLoadDiffPct)}%`,
        up: systemLoadDiffPct >= 0,
        subtitle: `${usedMemGB}/${totalMemGB} GB`,
      },
    },
    transactions,
    chartData,
  });
});

const getPublicStats = asyncHandler(async (req: Request, res: Response) => {
  const { Tenant } = require("../tenant/tenant.model");
  const totalTenants = await Tenant.countDocuments();
  // To avoid showing 0 or very small numbers early on, we could add a base offset, but we will show the exact real number as requested.

  ApiResponse.sendSuccess(res, 200, "Public stats retrieved", {
    totalTenants,
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// Complete Product & Store Analytics Controller Methods
// ─────────────────────────────────────────────────────────────────────────────

const trackEvents = asyncHandler(async (req: Request, res: Response) => {
  const ipAddress = getClientIp(req);
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const payload = req.body;
  const count = Array.isArray(payload?.events) ? payload.events.length : 0;

  // Respond immediately for telemetry events; process bulkWrite updates in background
  ApiResponse.sendSuccess(res, 200, 'Analytics events processed successfully', {
    processed: count,
    success: true,
  });

  if (count > 0) {
    setImmediate(() => {
      AnalyticsService.trackEvents(payload, { ipAddress, userAgent }).catch((err) => {
        console.error('Background trackEvents error:', err);
      });
    });
  }
});

const getMerchantOverview = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await AnalyticsService.getMerchantOverview(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Merchant analytics overview retrieved', result);
});

const getMerchantTimeline = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await AnalyticsService.getMerchantTimeline(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Merchant analytics timeline retrieved', result);
});

const getMerchantTopProducts = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await AnalyticsService.getMerchantTopProducts(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Top products retrieved', result);
});

const getMerchantProducts = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = (req as any).user.tenantId;
  const result = await AnalyticsService.getMerchantProducts(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Product analytics retrieved', result.data, result.meta);
});

const getAdminOverview = asyncHandler(async (req: Request, res: Response) => {
  const result = await AnalyticsService.getAdminOverview(req.query);
  ApiResponse.sendSuccess(res, 200, 'Global analytics overview retrieved', result);
});

const getAdminMerchants = asyncHandler(async (req: Request, res: Response) => {
  const result = await AnalyticsService.getAdminMerchants(req.query);
  ApiResponse.sendSuccess(res, 200, 'Merchant-wise analytics retrieved', result.data, result.meta);
});

const getAdminMerchantDetails = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = req.params.tenantId as string;
  const [overview, timeline, topProducts] = await Promise.all([
    AnalyticsService.getMerchantOverview(tenantId, req.query),
    AnalyticsService.getMerchantTimeline(tenantId, req.query),
    AnalyticsService.getMerchantTopProducts(tenantId, req.query),
  ]);

  ApiResponse.sendSuccess(res, 200, 'Merchant details analytics retrieved', {
    overview,
    timeline,
    topProducts,
  });
});

const getAdminMerchantProducts = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = req.params.tenantId as string;
  const result = await AnalyticsService.getMerchantProducts(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Merchant products analytics retrieved', result.data, result.meta);
});

const getAdminMerchantTimeline = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = req.params.tenantId as string;
  const result = await AnalyticsService.getMerchantTimeline(tenantId, req.query);
  ApiResponse.sendSuccess(res, 200, 'Merchant timeline retrieved', result);
});

const getAdminSalesOverview = asyncHandler(async (req: Request, res: Response) => {
  const result = await AnalyticsService.getAdminSalesOverview(req.query);
  ApiResponse.sendSuccess(res, 200, 'Platform sales & revenue overview retrieved', result);
});

export const AnalyticsController = {
  recordVisit,
  getDashboardStats,
  getSuperAdminStats,
  getDashboardSummary,
  getPublicStats,
  trackEvents,
  getMerchantOverview,
  getMerchantTimeline,
  getMerchantTopProducts,
  getMerchantProducts,
  getAdminOverview,
  getAdminMerchants,
  getAdminMerchantDetails,
  getAdminMerchantProducts,
  getAdminMerchantTimeline,
  getAdminSalesOverview,
};
