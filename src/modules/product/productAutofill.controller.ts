import { Request, Response } from 'express';
import CustomError from '../../helpers/CustomError';
import ApiResponse from '../../utils/apiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { ProductAutofillService } from './productAutofill.service';
import { AutofillOutputLanguage } from './productAutofill.validation';

const autofillProduct = asyncHandler(async (req: Request, res: Response) => {
  if (!req.is('application/json')) {
    throw new CustomError(415, 'Content-Type must be application/json');
  }

  const tenantId = req.user?.tenantId;
  if (!tenantId) {
    throw new CustomError(401, 'Unauthorized: merchant tenant context missing');
  }

  const { rawText, outputLanguage } = req.body as {
    rawText: string;
    outputLanguage?: AutofillOutputLanguage;
  };
  const result = await ProductAutofillService.autofillProduct(
    String(tenantId),
    rawText,
    outputLanguage || 'auto'
  );

  return ApiResponse.sendSuccess(res, 200, 'Product details generated successfully', result);
});

const getAutofillUsage = asyncHandler(async (req: Request, res: Response) => {
  const tenantId = req.user?.tenantId;
  if (!tenantId) {
    throw new CustomError(401, 'Unauthorized: merchant tenant context missing');
  }

  const usage = await ProductAutofillService.getDailyUsage(String(tenantId));
  return ApiResponse.sendSuccess(res, 200, 'AI autofill usage fetched successfully', usage);
});

const getAdminAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  const analytics = await ProductAutofillService.getAdminAnalytics();
  return ApiResponse.sendSuccess(res, 200, 'AI autofill analytics fetched successfully', analytics);
});

const clearAdminErrors = asyncHandler(async (_req: Request, res: Response) => {
  await ProductAutofillService.clearAdminErrors();
  return ApiResponse.sendSuccess(res, 200, 'AI autofill errors cleared successfully', null);
});

const updateAdminDailyLimit = asyncHandler(async (req: Request, res: Response) => {
  const { dailyLimit, rpmLimit, tpmLimit, rpdLimit, showBetaBadge } = req.body as {
    dailyLimit?: number;
    rpmLimit?: number;
    tpmLimit?: number;
    rpdLimit?: number;
    showBetaBadge?: boolean;
  };
  const updated = await ProductAutofillService.updateAdminDailyLimit({
    dailyLimit,
    rpmLimit,
    tpmLimit,
    rpdLimit,
    showBetaBadge,
  });
  return ApiResponse.sendSuccess(res, 200, 'AI autofill settings updated successfully', updated);
});

const resetMerchantDailyUsage = asyncHandler(async (req: Request, res: Response) => {
  const { tenantId } = (req.body || {}) as { tenantId?: string };
  await ProductAutofillService.resetMerchantDailyUsage(tenantId);
  return ApiResponse.sendSuccess(
    res,
    200,
    tenantId ? 'Merchant daily usage reset to 0' : 'All merchants daily usage reset to 0',
    null
  );
});

export const ProductAutofillController = {
  autofillProduct,
  getAutofillUsage,
  getAdminAnalytics,
  clearAdminErrors,
  updateAdminDailyLimit,
  resetMerchantDailyUsage,
};
