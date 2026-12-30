import { defineModel } from './defineModel.js';

const Setting = defineModel('Setting', {
  key: { type: String, required: true, default: 'plant' },
  plantName: { type: String, required: true, default: 'BRICKS Main Plant' },
  monthlyCapacity: { type: Number, required: true, min: 1, default: 1000000 },
  lowStockLevel: { type: Number, required: true, min: 0, default: 100000 }
}, { uniqueKey: 'key' });

export default Setting;
