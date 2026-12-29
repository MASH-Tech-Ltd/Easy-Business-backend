import { Router } from 'express';
import { AuthRoutes } from '../modules/auth/auth.route';
import { ProductRoutes } from '../modules/product/product.route';
import { TenantRoutes } from '../modules/tenant/tenant.route';
import { CategoryRoutes } from '../modules/category/category.route';
import { PackageRoutes } from '../modules/package/package.route';
import { AddonRoutes } from '../modules/addon/addon.route';
import { SubscriptionRoutes } from '../modules/subscription/subscription.route';
import { OrderRoutes } from '../modules/order/order.route';
import { CourierRoutes } from '../modules/courier/courier.route';
import { CustomerRoutes } from '../modules/customer/customer.route';
import { ThemeRoutes } from '../modules/theme/theme.route';
import { AnalyticsRoutes } from '../modules/analytics/analytics.route';
import { SystemRoutes } from '../modules/system/system.route';
import { BillingRoutes } from '../modules/billing/billing.route';
import { StorefrontRoutes } from '../modules/storefront/storefront.route';
import { FraudCheckRoutes } from '../modules/fraudCheck/fraudCheck.route';

import { UserRoutes } from '../modules/user/user.route';
import { SupportRoutes } from '../modules/support/support.route';
import { NotificationRoutes } from '../modules/notification/notification.route';
import { SeedRoutes } from '../modules/seed/seed.route';
import { CheckoutLeadRoutes } from '../modules/checkoutLead/checkoutLead.route';
import { ContactInquiryRoutes } from '../modules/contactInquiry/contactInquiry.route';
import { TrackingRoutes } from '../modules/analytics/tracking.route';
import { CourierSyncRoutes } from '../modules/courierSync/courierSync.route';
import { ReferralRoutes } from '../modules/referral/referral.route';
import { BlogRoutes } from '../modules/blog/blog.route';
import { AffiliateRoutes } from '../modules/affiliate/affiliate.route';
import { BlockedPhoneRoutes } from '../modules/blockedPhone/blockedPhone.route';
import { MediaRoutes } from '../modules/media/media.route';
import { ResourceRoutes } from '../modules/resource/resource.route';
import { CouponRoutes } from '../modules/coupon/coupon.route';
import { LandingPageRoutes } from '../modules/landingPage/landingPage.route';


const router = Router();

const moduleRoutes = [
  {
    path: '/users',
    route: UserRoutes,
  },
  {
    path: '/tenants',
    route: TenantRoutes,
  },
  {
    path: '/auth',
    route: AuthRoutes,
  },
  {
    path: '/categories',
    route: CategoryRoutes,
  },
  {
    path: '/products',
    route: ProductRoutes,
  },
  {
    path: '/packages',
    route: PackageRoutes,
  },
  {
    path: '/subscriptions',
    route: SubscriptionRoutes,
  },
  {
    path: '/addons',
    route: AddonRoutes,
  },
  {
    path: '/orders',
    route: OrderRoutes,
  },
  {
    path: '/courier',
    route: CourierRoutes,
  },
  {
    path: '/customers',
    route: CustomerRoutes,
  },
  {
    path: '/themes',
    route: ThemeRoutes,
  },
  {
    path: '/analytics',
    route: AnalyticsRoutes,
  },
  {
    path: '/tracking',
    route: TrackingRoutes,
  },
  {
    path: '/system',
    route: SystemRoutes,
  },
  {
    path: '/billing',
    route: BillingRoutes,
  },
  {
    path: '/storefront',
    route: StorefrontRoutes,
  },
  {
    path: '/fraud',
    route: FraudCheckRoutes,
  },
  {
    path: '/notifications',
    route: NotificationRoutes,
  },
  {
    path: '/support',
    route: SupportRoutes,
  },
  {
    path: '/seed',
    route: SeedRoutes,
  },
  {
    path: '/checkout-leads',
    route: CheckoutLeadRoutes,
  },
  {
    path: '/contact-inquiries',
    route: ContactInquiryRoutes,
  },
  {
    path: '/courier-sync',
    route: CourierSyncRoutes,
  },
  {
    path: '/referrals',
    route: ReferralRoutes,
  },
  {
    path: '/blogs',
    route: BlogRoutes,
  },
  {
    path: '/affiliates',
    route: AffiliateRoutes,
  },
  {
    path: '/blocked-phones',
    route: BlockedPhoneRoutes,
  },
  {
    path: '/media',
    route: MediaRoutes,
  },
  {
    path: '/resources',
    route: ResourceRoutes,
  },
  {
    path: '/coupons',
    route: CouponRoutes,
  },
  {
    path: '/landing-pages',
    route: LandingPageRoutes,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

router.get('/', (req, res) => {
  res.json({ message: 'Welcome to MASH ECO Multitenant API' });
});

export default router;
