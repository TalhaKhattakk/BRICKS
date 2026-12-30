import mongoose from 'mongoose';
import { demoConnection } from './defineModel.js';

const demoSessionSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  profiles: {
    admin: { name: String, phone: String },
    customer: { name: String, phone: String },
  },
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

demoSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default demoConnection.model('DemoSession', demoSessionSchema);
