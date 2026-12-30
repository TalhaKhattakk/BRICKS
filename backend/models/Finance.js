import { defineModel } from './defineModel.js';

const Finance = defineModel('Finance', {
  transactionId: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Income', 'Expense']
  },
  amount: {
    type: Number,
    required: true,
    min: [0.01, 'Amount must be greater than 0']
  }
}, { uniqueKey: 'transactionId' });

export default Finance;
