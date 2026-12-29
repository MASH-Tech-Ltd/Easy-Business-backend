import { Types } from 'mongoose';
import slugify from 'slugify';
import CustomError from '../../helpers/CustomError';
import { LandingPage, ILandingPage } from './landingPage.model';
import { Product } from '../product/product.model';
import { Tenant } from '../tenant/tenant.model';
import { Courier } from '../courier/courier.model';
import { Subscription } from '../subscription/subscription.model';
import { MediaService } from '../media/media.service';

const normalizeMediaPath = (raw?: string | null): string => {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s) return '';
  try {
    return new URL(s).pathname;
  } catch {
    return s;
  }
};

const deleteUnusedImages = async (
  tenantId: string,
  urls: Array<string | undefined | null>,
  reason: string
) => {
  const candidates = Array.from(
    new Set(urls.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean))
  );
  if (candidates.length === 0) return;

  const tenant = await Tenant.findById(tenantId).select('logo').lean().catch(() => null);
  const storeLogo = typeof tenant?.logo === 'string' ? tenant.logo.trim() : '';
  const storeLogoPath = normalizeMediaPath(storeLogo);

  const safeToDelete: string[] = [];
  for (const url of candidates) {
    if (url === storeLogo || (storeLogoPath && normalizeMediaPath(url) === storeLogoPath)) {
      continue;
    }
    const stillUsedByAnotherLp = await LandingPage.exists({
      tenantId: new Types.ObjectId(tenantId),
      $or: [{ heroImage: url }, { benefitsImage: url }, { logoUrl: url }],
    }).catch(() => false);
    if (!stillUsedByAnotherLp) {
      safeToDelete.push(url);
    }
  }
  if (safeToDelete.length === 0) return;

  await MediaService.deleteImages(safeToDelete, { tenantId, reason }).catch((err: any) => {
    console.warn(`[LandingPage] Failed to delete media (${reason}):`, err?.message);
  });
};

const LANDING_PAGES_ADDON_SLUG = 'landing_pages';

const getQuotaForTenant = async (tenantId: string) => {
  const [used, subscription] = await Promise.all([
    LandingPage.countDocuments({ tenantId: new Types.ObjectId(tenantId) }),
    Subscription.findOne({
      tenantId: new Types.ObjectId(tenantId),
      status: { $in: ['active', 'trial'] },
    } as any)
      .sort({ createdAt: -1 })
      .populate('purchasedAddons.addonId')
      .lean(),
  ]);

  const now = new Date();
  const purchased = (subscription?.purchasedAddons || []).find((pa: any) => {
    const slug = pa?.addonId?.slug;
    const notExpired = !pa?.endDate || new Date(pa.endDate) > now;
    return slug === LANDING_PAGES_ADDON_SLUG && pa?.isActive === true && pa?.status === 'active' && notExpired;
  });

  if (!purchased) {
    return {
      hasAddon: false,
      limit: 0,
      used,
      remaining: 0,
    };
  }

  const limit = Math.max(
    Number(purchased.limit) || 0,
    Number((purchased.addonId as any)?.defaultLimit) || 3
  );

  return {
    hasAddon: true,
    limit,
    used,
    remaining: Math.max(0, limit - used),
  };
};

function makeSlug(raw: string): string {
  const cleaned = slugify(raw || '', { lower: true, strict: true, trim: true })
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return cleaned || `offer-${Date.now().toString(36)}`;
}

async function ensureUniqueSlug(tenantId: string, baseSlug: string, excludeId?: string): Promise<string> {
  let candidate = makeSlug(baseSlug);
  let counter = 1;
  while (true) {
    const query: any = { tenantId: new Types.ObjectId(tenantId), slug: candidate };
    if (excludeId) query._id = { $ne: new Types.ObjectId(excludeId) };
    const exists = await LandingPage.exists(query);
    if (!exists) return candidate;
    candidate = `${makeSlug(baseSlug)}-${counter++}`;
  }
}

const listByTenant = async (tenantId: string) => {
  return LandingPage.find({ tenantId: new Types.ObjectId(tenantId) })
    .populate('productId', 'title slug images originalPrice discountedPrice stock')
    .sort({ createdAt: -1 })
    .lean();
};

const getByIdForTenant = async (tenantId: string, id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid landing page ID');
  }
  const doc = await LandingPage.findOne({
    _id: new Types.ObjectId(id),
    tenantId: new Types.ObjectId(tenantId),
  })
    .populate('productId', 'title slug images originalPrice discountedPrice stock')
    .lean();
  if (!doc) {
    throw new CustomError(404, 'Landing page not found');
  }
  return doc;
};

const createForTenant = async (tenantId: string, payload: Partial<ILandingPage>) => {
  const quota = await getQuotaForTenant(tenantId);
  if (!quota.hasAddon) {
    throw new CustomError(
      403,
      'Landing Pages add-on required (3 pages / ৳199 per month). Please purchase it from Subscription > Add-ons.'
    );
  }
  if (quota.used >= quota.limit) {
    throw new CustomError(
      403,
      `You have reached your Landing Pages limit (${quota.used}/${quota.limit}). Please extend your add-on limit in Subscription > Add-ons.`
    );
  }

  let product: any = null;
  if (payload.productId && String(payload.productId).trim()) {
    if (!Types.ObjectId.isValid(String(payload.productId))) {
      throw new CustomError(400, 'Invalid productId');
    }
    product = await Product.findOne({
      _id: new Types.ObjectId(String(payload.productId)),
      tenantId: new Types.ObjectId(tenantId),
    }).lean();
    if (!product) {
      throw new CustomError(404, 'Selected product not found in your store');
    }
  }

  const title = (payload.title || product?.title || payload.heroTitle || 'Product Landing Page').trim();
  const slug = await ensureUniqueSlug(tenantId, payload.slug || title);

  const doc = await LandingPage.create({
    ...payload,
    tenantId: new Types.ObjectId(tenantId),
    productId: product ? product._id : null,
    title,
    slug,
    heroTitle: (payload.heroTitle || title).trim(),
    templateId: payload.templateId || 'lp-01',
  });

  return doc.toObject();
};

const updateForTenant = async (tenantId: string, id: string, payload: Partial<ILandingPage>) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid landing page ID');
  }
  const existing = await LandingPage.findOne({
    _id: new Types.ObjectId(id),
    tenantId: new Types.ObjectId(tenantId),
  });
  if (!existing) {
    throw new CustomError(404, 'Landing page not found');
  }

  if (payload.productId && String(payload.productId).trim()) {
    if (!Types.ObjectId.isValid(String(payload.productId))) {
      throw new CustomError(400, 'Invalid productId');
    }
    const productExists = await Product.exists({
      _id: new Types.ObjectId(String(payload.productId)),
      tenantId: new Types.ObjectId(tenantId),
    });
    if (!productExists) {
      throw new CustomError(404, 'Selected product not found in your store');
    }
  }

  const nextPayload: any = { ...payload };
  if (!nextPayload.productId) {
    nextPayload.productId = null;
  }
  delete nextPayload.tenantId;
  delete nextPayload._id;

  if (typeof nextPayload.slug === 'string') {
    const rawSlug = nextPayload.slug.trim();
    nextPayload.slug = await ensureUniqueSlug(
      tenantId,
      rawSlug || nextPayload.title || existing.title,
      id
    );
  }

  const updated = await LandingPage.findByIdAndUpdate(id, nextPayload, {
    new: true,
    runValidators: true,
  })
    .populate('productId', 'title slug images originalPrice discountedPrice stock')
    .lean();

  const replacedUrls: string[] = [];
  for (const field of ['heroImage', 'benefitsImage', 'logoUrl'] as const) {
    const oldVal = typeof existing[field] === 'string' ? existing[field].trim() : '';
    const newVal = typeof nextPayload[field] === 'string' ? nextPayload[field].trim() : undefined;
    if (oldVal && newVal !== undefined && newVal !== oldVal) {
      replacedUrls.push(oldVal);
    }
  }
  if (replacedUrls.length > 0) {
    void deleteUnusedImages(tenantId, replacedUrls, 'landing_page_update');
  }

  return updated;
};

const deleteForTenant = async (tenantId: string, id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new CustomError(400, 'Invalid landing page ID');
  }
  const deleted = await LandingPage.findOneAndDelete({
    _id: new Types.ObjectId(id),
    tenantId: new Types.ObjectId(tenantId),
  }).lean();
  if (!deleted) {
    throw new CustomError(404, 'Landing page not found');
  }

  void deleteUnusedImages(
    tenantId,
    [deleted.heroImage, deleted.benefitsImage, deleted.logoUrl],
    'landing_page_delete'
  );

  return deleted;
};

const getPublicBySlug = async (tenantSlug: string, pageSlug: string) => {
  const cleanTenant = String(tenantSlug || '').toLowerCase().trim();
  const cleanSlug = String(pageSlug || '').toLowerCase().trim().replace(/^\/?(lp\/)+/i, '');

  let tenant: any = null;
  let landingPage: any = null;

  if (!cleanTenant || cleanTenant === 'main') {
    // Allow direct /lp/:slug resolution on root localhost / main domain
    landingPage = await LandingPage.findOne({
      slug: cleanSlug,
      isPublished: true,
    })
      .populate('productId')
      .lean();

    if (landingPage) {
      tenant = await Tenant.findOne({
        _id: landingPage.tenantId,
        status: 'active',
      })
        .select('_id name slug domain customDomain logo contactPhone contactEmail contactAddress isOnline isOnlineByAdmin')
        .lean();
    }
  } else {
    tenant = await Tenant.findOne({
      $or: [{ slug: cleanTenant }, { customDomain: cleanTenant }, { domain: cleanTenant }],
      status: 'active',
    })
      .select('_id name slug domain customDomain logo contactPhone contactEmail contactAddress isOnline isOnlineByAdmin')
      .lean();

    if (!tenant) {
      throw new CustomError(404, 'Store not found');
    }

    landingPage = await LandingPage.findOne({
      tenantId: tenant._id,
      slug: cleanSlug,
      isPublished: true,
    })
      .populate('productId')
      .lean();
  }

  if (!tenant || !landingPage) {
    throw new CustomError(404, 'Landing page not found');
  }

  void LandingPage.updateOne({ _id: landingPage._id }, { $inc: { views: 1 } }).catch(() => {});

  const fallbackProduct = landingPage.productId || {
    _id: String(landingPage._id),
    title: landingPage.title,
    price: landingPage.customPrice || 0,
    images: landingPage.heroImage ? [landingPage.heroImage] : [],
  };

  const courier = await Courier.findOne({ tenantId: tenant._id })
    .select('insideDhaka outsideDhaka')
    .lean();

  const insideDhakaShipping =
    typeof courier?.insideDhaka === 'number'
      ? courier.insideDhaka
      : landingPage.insideDhakaShipping ?? 60;
  const outsideDhakaShipping =
    typeof courier?.outsideDhaka === 'number'
      ? courier.outsideDhaka
      : landingPage.outsideDhakaShipping ?? 120;

  return {
    landingPage: {
      ...landingPage,
      insideDhakaShipping,
      outsideDhakaShipping,
    },
    product: fallbackProduct,
    storeInfo: tenant,
  };
};

export const LandingPageService = {
  listByTenant,
  getQuotaForTenant,
  getByIdForTenant,
  createForTenant,
  updateForTenant,
  deleteForTenant,
  deleteUnusedImages,
  getPublicBySlug,
};
