import { IAddon } from './addon.interface';
import { Addon } from './addon.model';
import { Subscription } from '../subscription/subscription.model';
import CustomError from '../../helpers/CustomError';
import { CacheInvalidation } from '../../services/cache/cache.invalidation';


const notifyPackageUpdate = async () => {
  try {
    const io = require('../../socket').getIO();
    io.emit('refresh_packages');
  } catch (error) {}
};

const createAddon = async (payload: IAddon): Promise<IAddon> => {
  const isExist = await Addon.findOne({ slug: payload.slug });
  if (isExist) {
    throw new CustomError(400, 'Addon with this slug already exists');
  }
  const created = await Addon.create(payload);
  void CacheInvalidation.invalidateAllSubscriptions();
  await notifyPackageUpdate();
  return created;
};

const getAllAddons = async (): Promise<IAddon[]> => {
  return await Addon.find();
};

const getAddonById = async (id: string): Promise<IAddon | null> => {
  return await Addon.findById(id);
};

const updateAddon = async (id: string, payload: Partial<IAddon>): Promise<IAddon> => {
  const addon = await Addon.findByIdAndUpdate(id, payload, { returnDocument: 'after' });
  if (!addon) {
    throw new CustomError(404, 'Addon not found');
  }
  if (payload.defaultLimit !== undefined && Number(payload.defaultLimit) > 0) {
    const newDefaultLimit = Number(payload.defaultLimit);
    await Subscription.updateMany(
      { status: 'active', 'purchasedAddons.addonId': addon._id },
      { $set: { 'purchasedAddons.$[elem].limit': newDefaultLimit } },
      {
        arrayFilters: [
          { 'elem.addonId': addon._id, 'elem.limit': { $lt: newDefaultLimit } },
        ],
      }
    );
  }
  void CacheInvalidation.invalidateAllSubscriptions();
  await notifyPackageUpdate();
  return addon;
};

const deleteAddon = async (id: string): Promise<void> => {
  const addon = await Addon.findByIdAndDelete(id);
  if (!addon) {
    throw new CustomError(404, 'Addon not found');
  }
  void CacheInvalidation.invalidateAllSubscriptions();
  await notifyPackageUpdate();
};

export const AddonService = {
  createAddon,
  getAllAddons,
  getAddonById,
  updateAddon,
  deleteAddon,
};
