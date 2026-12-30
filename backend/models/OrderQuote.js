import mongoose from 'mongoose';
import { defineModel } from './defineModel.js';

const OrderQuote = defineModel('OrderQuote', {
  companyName: {
    type: String,
    required: true
  },
  contactPerson: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  product: {
    type: String,
    required: true
  },
  quantity: {
    type: String,
    required: true
  },
  // Exact number of bricks. Older records only have the free-text quantity.
  units: {
    type: Number,
    min: 1
  },
  // Sale created when the order is accepted
  saleOrderId: {
    type: String
  },
  location: {
    type: String,
  },
  description: {
    type: String,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional for guest checkouts if any
  },
  status: {
    type: String,
    default: 'Pending',
    enum: ['Pending', 'Reviewed', 'Quoted', 'Processing', 'Delivered', 'Rejected']
  },
  totalPrice: {
    type: Number,
    default: 0,
    min: 0
  },
  isRead: {
    type: Boolean,
    default: false
  }
});

export default OrderQuote;
