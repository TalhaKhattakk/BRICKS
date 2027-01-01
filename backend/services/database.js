import mongoose from 'mongoose';
import env from '../config/env.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { seedProducts } from './catalog.js';

const connect = async () => {
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
    // Vercel may run several copies of the app, and free databases limit connections
    ...(env.onVercel && { maxPoolSize: 5, maxIdleTimeMS: 60000 }),
  });
  if (env.demo.enabled && mongoose.connection.name === env.demo.dbName) {
    throw new Error('DEMO_DB_NAME must be different from the main database.');
  }
  // A brand-new database gets the starting catalog. One in use is never touched.
  if (!(await User.exists({})) && !(await Product.exists({}))) await seedProducts();
};

let connecting = null;

// Connects once and shares the result. After a failure the next call tries again.
export const connectDatabase = () => {
  connecting ??= connect().catch((error) => {
    connecting = null;
    throw error;
  });
  return connecting;
};
