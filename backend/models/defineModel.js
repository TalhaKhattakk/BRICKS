import mongoose from 'mongoose';
import env from '../config/env.js';

// The demo has its own database. It shares the connection pool but never the collections.
export const demoConnection = mongoose.connection.useDb(env.demo.dbName, { useCache: true });

export const liveModels = {};
export const demoModels = {};

// Registers a model twice: once for real data, and once for the demo, where every
// record belongs to a single visitor's session and expires with it.
export const defineModel = (name, definition, { uniqueKey } = {}) => {
  const liveSchema = new mongoose.Schema(definition, { timestamps: true });
  const demoSchema = new mongoose.Schema(definition, { timestamps: true });

  demoSchema.add({
    demoSession: { type: String, required: true, select: false },
    expiresAt: { type: Date, required: true, select: false },
  });
  demoSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  if (uniqueKey) {
    liveSchema.index({ [uniqueKey]: 1 }, { unique: true });
    demoSchema.index({ demoSession: 1, [uniqueKey]: 1 }, { unique: true });
  } else {
    demoSchema.index({ demoSession: 1 });
  }

  liveModels[name] = mongoose.model(name, liveSchema);
  demoModels[name] = demoConnection.model(name, demoSchema);
  return liveModels[name];
};
