import { settingSchema } from '../utils/schemas.js';

export const DEFAULT_SETTINGS = { plantName: 'BRICKS Main Plant', monthlyCapacity: 1000000, lowStockLevel: 100000 };

export const loadSettings = async (store) => (await store.Setting.findOne({ key: 'plant' })) || DEFAULT_SETTINGS;

export const getSettings = async (req, res) => {
  res.json(await loadSettings(req.store));
};

export const updateSettings = async (req, res) => {
  const data = settingSchema.parse(req.body);
  const existing = await req.store.Setting.findOne({ key: 'plant' });
  res.json(existing
    ? await req.store.Setting.updateById(existing._id, data)
    : await req.store.Setting.create({ key: 'plant', ...data }));
};
