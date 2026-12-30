import { defineModel } from './defineModel.js';

const Worker = defineModel('Worker', {
  workerId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Contract', 'Daily Wage', 'Permanent']
  },
  status: {
    type: String,
    required: true,
    enum: ['Active', 'On Leave', 'Inactive']
  },
  attendance: {
    type: String,
    required: true,
    default: '0/26'
  },
  earnings: {
    type: String,
    required: true,
    default: '₨ 0'
  }
}, { uniqueKey: 'workerId' });

export default Worker;
