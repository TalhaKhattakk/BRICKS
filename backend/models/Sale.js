import { defineModel } from './defineModel.js';

const Sale = defineModel('Sale', {
  orderId: {
    type: String,
    required: true
  },
  customer: {
    type: String,
    required: true
  },
  qty: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be greater than 0']
  },
  amount: {
    type: Number,
    required: true,
    min: [0.01, 'Amount must be greater than 0']
  },
  status: {
    type: String,
    required: true,
    default: 'Pending',
    enum: ['Pending', 'In Production', 'Dispatched', 'Delivered', 'Cancelled']
  }
}, { uniqueKey: 'orderId' });

export default Sale;
