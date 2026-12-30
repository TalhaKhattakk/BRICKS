import { defineModel } from './defineModel.js';

const Transport = defineModel('Transport', {
  truckId: {
    type: String,
    required: true
  },
  driverName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['Available', 'On Delivery'],
    default: 'Available'
  },
  assignedOrder: {
    type: String, // Can be Order ID or Client Name
    default: 'None'
  },
  deliveryStatus: {
    type: String,
    default: 'Idle'
  }
}, { uniqueKey: 'truckId' });

export default Transport;
