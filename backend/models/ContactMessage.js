import { defineModel } from './defineModel.js';

const ContactMessage = defineModel('ContactMessage', {
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: 'New',
    enum: ['New', 'Read', 'Replied']
  }
});

export default ContactMessage;
