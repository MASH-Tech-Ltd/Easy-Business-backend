import { Request, Response } from "express";
import { UserService } from "./user.service";
import ApiResponse from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { MediaService } from "../media/media.service";
import CustomError from "../../helpers/CustomError";
import { User } from "../auth/auth.model";
import { getIO } from "../../socket";

const isValidBDPhone = (phone?: string): boolean => {
  if (!phone || !phone.trim()) return true;
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  return /^(?:\+?88|88)?01[3-9]\d{8}$/.test(cleanPhone);
};

const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const tenantId = (req as any).user.tenantId ? String((req as any).user.tenantId) : null;
  let oldAvatar: any = null;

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

  const pendingFilePath = req.file?.path;
  if (pendingFilePath) {
    const oldUser = await UserService.getUserById(userId);
    if (oldUser && oldUser.avatar && (oldUser.avatar.public_id || oldUser.avatar.secure_url)) {
      oldAvatar = oldUser.avatar;
    }
  }

  const result = await UserService.updateProfile(userId, req.body);

  if (pendingFilePath) {
    setImmediate(async () => {
      try {
        const uploadResult = await MediaService.uploadImage(null, pendingFilePath, {
          tenantId,
          kind: 'avatar',
          userId,
        });
        const uploadedAvatar = {
          public_id: uploadResult.public_id,
          secure_url: uploadResult.secure_url,
          provider: uploadResult.provider,
        };
        await User.updateOne({ _id: userId }, { $set: { avatar: uploadedAvatar } });

        if (oldAvatar) {
          MediaService.deleteImages([oldAvatar], { tenantId, reason: 'avatar_update' }).catch(err =>
            console.error("Failed to delete old avatar:", err)
          );
        }

        try {
          const io = getIO();
          io.to(`user_${String(userId)}`).emit('user_avatar_updated', {
            userId: String(userId),
            avatar: uploadedAvatar,
          });
        } catch {}
      } catch (err: any) {
        console.error('Background user avatar upload failed:', err);
        try {
          const io = getIO();
          io.to(`user_${String(userId)}`).emit('user_avatar_upload_failed', {
            userId: String(userId),
            message: err?.message || 'Failed to upload profile avatar',
          });
        } catch {}
      }
    });
  }

  ApiResponse.sendSuccess(res, 200, "Profile updated successfully", result);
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
  updateProfile,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
