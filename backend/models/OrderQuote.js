import mongoose from 'mongoose';

const orderQuoteSchema = new mongoose.Schema({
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
    default: 0
  },
  isRead: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

const OrderQuote = mongoose.model('OrderQuote', orderQuoteSchema);
export default OrderQuote;
