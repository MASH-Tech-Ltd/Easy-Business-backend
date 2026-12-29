import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { randomUUID } from 'crypto';
import { asyncHandler } from '../../utils/asyncHandler';
import ApiResponse from '../../utils/apiResponse';
import CustomError from '../../helpers/CustomError';
import { MediaService } from '../media/media.service';
import { getIO } from '../../socket';
import { LandingPage } from './landingPage.model';
import { LandingPageService } from './landingPage.service';

const listLandingPages = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = String((req as any).user.tenantId);
  const [data, quota] = await Promise.all([
    LandingPageService.listByTenant(tenantId),
    LandingPageService.getQuotaForTenant(tenantId),
  ]);
  ApiResponse.sendSuccess(res, 200, 'Landing pages retrieved successfully', data, { quota });
});

const getLandingPageById = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = String((req as any).user.tenantId);
  const data = await LandingPageService.getByIdForTenant(tenantId, req.params.id as string);
  ApiResponse.sendSuccess(res, 200, 'Landing page retrieved successfully', data);
});

function parseFormBody(body: Record<string, any>) {
  const parsed: Record<string, any> = { ...body };
  if (typeof parsed.sectionColors === 'string') {
    try {
      parsed.sectionColors = JSON.parse(parsed.sectionColors);
    } catch {
      delete parsed.sectionColors;
    }
  }
  for (const arrayKey of ['benefitsList', 'ourPoints', 'othersPoints']) {
    if (typeof parsed[arrayKey] === 'string') {
      try {
        parsed[arrayKey] = JSON.parse(parsed[arrayKey]);
      } catch {
        parsed[arrayKey] = parsed[arrayKey]
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean);
      }
    }
  }
  if (typeof parsed.isPublished === 'string') {
    parsed.isPublished = parsed.isPublished === 'true';
  }
  if (typeof parsed.countdownEnabled === 'string') {
    parsed.countdownEnabled = parsed.countdownEnabled === 'true';
  }
  for (const numKey of ['insideDhakaShipping', 'outsideDhakaShipping']) {
    if (parsed[numKey] !== undefined && parsed[numKey] !== '') {
      parsed[numKey] = Number(parsed[numKey]);
    }
  }
  if (parsed.customPrice === '' || parsed.customPrice === 'null' || parsed.customPrice === null) {
    parsed.customPrice = null;
  } else if (parsed.customPrice !== undefined) {
    parsed.customPrice = Number(parsed.customPrice);
  }
  return parsed;
}

const FILE_FIELD_MAP: Record<string, 'logoUrl' | 'heroImage' | 'benefitsImage'> = {
  logoFile: 'logoUrl',
  heroImageFile: 'heroImage',
  benefitsImageFile: 'benefitsImage',
};

function queueBackgroundLandingUploads(
  req: Request,
  tenantId: string,
  landingPageId: string
) {
  const files = (req as any).files as Record<string, any[]> | undefined;
  if (!files) return;

  const jobs: Array<{ dbField: 'logoUrl' | 'heroImage' | 'benefitsImage'; path: string }> = [];
  for (const [formField, dbField] of Object.entries(FILE_FIELD_MAP)) {
    const file = files[formField]?.[0];
    if (file?.path) {
      jobs.push({ dbField, path: file.path });
    }
  }
  if (jobs.length === 0) return;

  const userId = (req as any).user?._id ? String((req as any).user._id) : undefined;

  setImmediate(async () => {
    try {
      const existingDoc = await LandingPage.findOne({
        _id: new Types.ObjectId(landingPageId),
        tenantId: new Types.ObjectId(tenantId),
      })
        .select('heroImage benefitsImage logoUrl')
        .lean();

      const updates: Record<string, string> = {};
      await Promise.all(
        jobs.map(async (job) => {
          const uploaded = await MediaService.uploadImage(null, job.path, {
            tenantId,
            kind: 'banner',
          });
          updates[job.dbField] = uploaded.secure_url;
        })
      );

      await LandingPage.updateOne(
        { _id: new Types.ObjectId(landingPageId), tenantId: new Types.ObjectId(tenantId) },
        { $set: updates }
      );

      if (existingDoc) {
        const oldUrls = Object.entries(updates)
          .map(([field, newUrl]) => {
            const prev = (existingDoc as any)[field];
            return typeof prev === 'string' && prev && prev !== newUrl ? prev : '';
          })
          .filter(Boolean);
        if (oldUrls.length > 0) {
          void LandingPageService.deleteUnusedImages(tenantId, oldUrls, 'landing_page_image_replace');
        }
      }

      try {
        const io = getIO();
        const payload = { landingPageId, updates };
        if (tenantId) io.to(`tenant_${tenantId}`).emit('landing_page_images_updated', payload);
        if (userId) io.to(`user_${userId}`).emit('landing_page_images_updated', payload);
      } catch {}
    } catch (err: any) {
      console.error('Background landing page image upload failed:', err);
    }
  });
}

const createLandingPage = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = String((req as any).user.tenantId);
  const body = parseFormBody(req.body || {});
  const data = await LandingPageService.createForTenant(tenantId, body);
  if (data?._id) {
    queueBackgroundLandingUploads(req, tenantId, String(data._id));
  }
  ApiResponse.sendSuccess(res, 201, 'Landing page created successfully', data);
});

const updateLandingPage = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = String((req as any).user.tenantId);
  const body = parseFormBody(req.body || {});
  const data = await LandingPageService.updateForTenant(tenantId, req.params.id as string, body);
  if (data?._id) {
    queueBackgroundLandingUploads(req, tenantId, String(data._id));
  }
  ApiResponse.sendSuccess(res, 200, 'Landing page updated successfully', data);
});

const deleteLandingPage = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = String((req as any).user.tenantId);
  await LandingPageService.deleteForTenant(tenantId, req.params.id as string);
  ApiResponse.sendSuccess(res, 200, 'Landing page deleted successfully', null);
});

const getPublicLandingPage = asyncHandler(async (req: Request, res: Response) => {
  const tenantSlug = req.params.tenantSlug as string;
  const slug = req.params.slug as string;
  const data = await LandingPageService.getPublicBySlug(tenantSlug, slug);
  ApiResponse.sendSuccess(res, 200, 'Public landing page retrieved successfully', data);
});

const ALLOWED_IMAGE_FIELDS = new Set(['logoUrl', 'heroImage', 'benefitsImage']);

const uploadLandingImage = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = String((req as any).user.tenantId);
  const userId = (req as any).user?._id ? String((req as any).user._id) : undefined;
  const file = (req as any).file;
  if (!file) {
    throw new CustomError(400, 'Please select an image file to upload');
  }

  const uploadId = String(req.body?.uploadId || randomUUID());
  const field = String(req.body?.field || '');
  const landingPageId = String(req.body?.landingPageId || '');
  const fileBuffer = file.buffer || null;
  const filePath = file.path || null;

  // Respond immediately so UI stays fast; upload to storage in background
  ApiResponse.sendSuccess(res, 202, 'Image upload queued', {
    uploadId,
    field,
    status: 'processing',
  });

  setImmediate(async () => {
    try {
      const result = await MediaService.uploadImage(fileBuffer, filePath, {
        tenantId,
        kind: 'banner',
      });

      if (
        landingPageId &&
        Types.ObjectId.isValid(landingPageId) &&
        ALLOWED_IMAGE_FIELDS.has(field)
      ) {
        const existingDoc = await LandingPage.findOne({
          _id: new Types.ObjectId(landingPageId),
          tenantId: new Types.ObjectId(tenantId),
        })
          .select('heroImage benefitsImage logoUrl')
          .lean();

        await LandingPage.updateOne(
          { _id: new Types.ObjectId(landingPageId), tenantId: new Types.ObjectId(tenantId) },
          { $set: { [field]: result.secure_url } }
        );

        const prevUrl = existingDoc ? (existingDoc as any)[field] : '';
        if (typeof prevUrl === 'string' && prevUrl && prevUrl !== result.secure_url) {
          void LandingPageService.deleteUnusedImages(tenantId, [prevUrl], 'landing_page_image_replace');
        }
      }

      try {
        const io = getIO();
        const payload = { uploadId, field, url: result.secure_url, public_id: result.public_id };
        if (tenantId) io.to(`tenant_${tenantId}`).emit('landing_image_uploaded', payload);
        if (userId) io.to(`user_${userId}`).emit('landing_image_uploaded', payload);
      } catch {}
    } catch (err: any) {
      console.error('Background landing image upload failed:', err);
      try {
        const io = getIO();
        const payload = { uploadId, field, message: err?.message || 'Failed to upload image' };
        if (tenantId) io.to(`tenant_${tenantId}`).emit('landing_image_upload_failed', payload);
        if (userId) io.to(`user_${userId}`).emit('landing_image_upload_failed', payload);
      } catch {}
    }
  });
});

export const LandingPageController = {
  listLandingPages,
  getLandingPageById,
  createLandingPage,
  updateLandingPage,
  deleteLandingPage,
  getPublicLandingPage,
  uploadLandingImage,
};
