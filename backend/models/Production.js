import { defineModel } from './defineModel.js';

const Production = defineModel('Production', {
  date: {
    type: String,
    required: true
  },
  batchId: {
    type: String,
    required: true
  },
  rawMaterial: {
    type: Number,
    required: true,
    min: [0, 'Raw material cannot be negative']
  },
  bricksShaped: {
    type: Number,
    required: true,
    min: [0, 'Bricks shaped cannot be negative']
  },
  bricksFired: {
    type: Number,
    required: true,
    min: [0, 'Bricks fired cannot be negative']
  },
  qcPassed: {
    type: String,
    required: true
  },
  rejectionRate: {
    type: Number,
    required: true,
    min: [0, 'Rejection rate cannot be negative'],
    max: [100, 'Rejection rate cannot exceed 100']
  },
  status: {
    type: String,
    required: true,
    enum: ['FIRING', 'COMPLETED', 'MIXING', 'SHAPING', 'DRYING', 'QC INSPECTION', 'READY']
  }
}, { uniqueKey: 'batchId' });

export default Production;
