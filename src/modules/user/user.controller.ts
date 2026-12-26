import { Request, Response } from "express";
import { UserService } from "./user.service";
import ApiResponse from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { MediaService } from "../media/media.service";
import CustomError from "../../helpers/CustomError";
import { User } from "../auth/auth.model";
import { getIO } from "../../socket";
import { CacheInvalidation } from "../../services/cache/cache.invalidation";

const isValidBDPhone = (phone?: string): boolean => {
  if (!phone || !phone.trim()) return true;
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  return /^(?:\+?88|88)?01[3-9]\d{8}$/.test(cleanPhone);
};

const getMe = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const result = await UserService.getUserById(userId);
  if (!result) {
    throw new CustomError(404, "User not found");
  }
  ApiResponse.sendSuccess(res, 200, "Profile retrieved successfully", result);
});

const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const tenantId = (req as any).user.tenantId ? String((req as any).user.tenantId) : null;

  // Validate personal phone
  if (req.body.phone && !isValidBDPhone(req.body.phone)) {
    throw new CustomError(400, "Invalid Bangladeshi phone number for Personal Phone. Must be a valid 11-digit BD number (e.g. 01XXXXXXXXXX).");
  }

  // Validate support phone in details
  if (req.body.details) {
    try {
      const parsedDetails = typeof req.body.details === 'string' && req.body.details.startsWith('{') 
        ? JSON.parse(req.body.details) 
        : req.body.details;
      if (parsedDetails?.supportPhone && !isValidBDPhone(parsedDetails.supportPhone)) {
        throw new CustomError(400, "Invalid Bangladeshi phone number for Support Phone. Must be a valid 11-digit BD number (e.g. 01XXXXXXXXXX).");
      }
    } catch (e: any) {
      if (e instanceof CustomError) throw e;
    }
  }

  const updatePayload: Record<string, any> = { ...req.body };
  delete updatePayload.avatar;
  const pendingFilePath = req.file?.path;

  const result = await UserService.updateProfile(userId, updatePayload);
  void CacheInvalidation.invalidateAdminTenants();

  ApiResponse.sendSuccess(
    res,
    200,
    "Profile updated successfully",
    result && pendingFilePath
      ? { ...result, avatarUploadPending: true }
      : result
  );

  // Process avatar upload in background and notify clients in real time via Socket.IO (like product images)
  if (pendingFilePath) {
    setImmediate(async () => {
      try {
        const [oldUser, uploadResult] = await Promise.all([
          User.findById(userId).select('avatar').lean(),
          MediaService.uploadImage(null, pendingFilePath, {
            tenantId,
            kind: 'avatar',
            userId,
          }),
        ]);

        const uploadedAvatar = {
          public_id: uploadResult.public_id,
          secure_url: uploadResult.secure_url,
          provider: uploadResult.provider,
        };

        await User.updateOne({ _id: userId }, { $set: { avatar: uploadedAvatar } });
        void CacheInvalidation.invalidateAdminTenants();

        if (
          oldUser?.avatar &&
          (oldUser.avatar.public_id || oldUser.avatar.secure_url) &&
          oldUser.avatar.public_id !== uploadedAvatar.public_id
        ) {
          MediaService.deleteImages([oldUser.avatar], { tenantId, reason: 'avatar_update' }).catch((err) =>
            console.error("Failed to delete old avatar:", err)
          );
        }

        try {
          const io = getIO();
          const syncPayload = {
            userId: String(userId),
            tenantId: tenantId || undefined,
            avatar: uploadedAvatar,
          };
          io.to(`user_${String(userId)}`).emit('user_avatar_updated', syncPayload);
          if (tenantId) {
            io.to(`tenant_${tenantId}`).emit('user_avatar_updated', syncPayload);
          }
          const superAdmins = await User.find({ role: 'super_admin' }).select('_id').lean();
          for (const admin of superAdmins) {
            io.to(`user_${String(admin._id)}`).emit('refresh_tenants');
          }
        } catch {}
      } catch (err: any) {
        console.error("Background avatar upload failed:", err);
        try {
          const io = getIO();
          const errPayload = {
            userId: String(userId),
            message: err?.message || "Failed to upload profile avatar",
          };
          io.to(`user_${String(userId)}`).emit('user_avatar_upload_failed', errPayload);
          if (tenantId) {
            io.to(`tenant_${tenantId}`).emit('user_avatar_upload_failed', errPayload);
          }
        } catch {}
      }
    });
  }
});

const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const result = await UserService.getAllUsers(req.query);
  ApiResponse.sendSuccess(res, 200, "Users retrieved successfully", result);
});

const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const result = await UserService.getUserById(req.params.id as string);
  ApiResponse.sendSuccess(res, 200, "User retrieved successfully", result);
});

const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const result = await UserService.updateUser(req.params.id as string, req.body);
  ApiResponse.sendSuccess(res, 200, "User updated successfully", result);
});

const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const result = await UserService.deleteUser(req.params.id as string);
  ApiResponse.sendSuccess(res, 200, "User deleted successfully", result);
});

export const UserController = {
  getMe,
  updateProfile,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
