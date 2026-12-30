import { defineModel } from './defineModel.js';

const Supplier = defineModel('Supplier', {
  vendorName: { type: String, required: true },
  supplierId: { type: String },
  companyName: { type: String, required: true },
  contactPerson: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String },
  primaryCategory: { 
    type: String, 
    required: true,
    enum: ['River Sand', 'Industrial Coal', 'Clay', 'Transport Services', 'Other']
  },
  supplyType: {
    type: String,
    required: true,
    enum: ['Raw Material', 'Transport', 'Equipment', 'Other']
  },
  qualityRating: { type: Number, min: 1, max: 5 },
  status: {
    type: String,
    required: true,
    enum: ['Active', 'Pending', 'Blocked']
  },
  lastDeliveryDate: { type: String },
  deliveryFrequency: {
    type: String,
    enum: ['Daily', 'Weekly', 'Monthly', 'On Demand']
  },
  notes: { type: String }
});

export default Supplier;
