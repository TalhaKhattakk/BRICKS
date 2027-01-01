import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import request from 'supertest';

// Configuration is read when the app is first imported, so it has to be set before that.
Object.assign(process.env, {
  NODE_ENV: 'test',
  JWT_SECRET: 'test-only-secret-that-is-long-enough-to-be-accepted',
  CLIENT_URL: 'http://localhost:5173',
  DEMO_ENABLED: 'true',
  DEMO_DB_NAME: 'bricks_test_demo',
  EMAIL_USER: '',
  EMAIL_PASS: '',
});

export const PASSWORD = 'correct horse battery';
const unlimited = new Proxy({}, { get: () => (req, res, next) => next() });

export const startTestApp = async ({ rateLimited = false } = {}) => {
  const mongo = await MongoMemoryServer.create();
  const { default: createApp } = await import('../app.js');
  const { default: User } = await import('../models/User.js');
  const { liveModels, demoModels } = await import('../models/index.js');
  const { default: DemoSession } = await import('../models/DemoSession.js');
  const { default: RateLimit } = await import('../models/RateLimit.js');

  await mongoose.connect(mongo.getUri('bricks_test'));
  await Promise.all([User, DemoSession, RateLimit, ...Object.values(liveModels), ...Object.values(demoModels)].map((m) => m.init()));

  const app = createApp(rateLimited ? undefined : unlimited);
  const visitor = () => request.agent(app);

  return {
    app, visitor, User, liveModels, demoModels, DemoSession,
    signIn: async (role, email = `${role}@example.com`) => {
      if (!(await User.exists({ email }))) await User.create({ email, password: PASSWORD, role, isVerified: true });
      const agent = visitor();
      await agent.post('/api/auth/login').send({ email, password: PASSWORD }).expect(200);
      return agent;
    },
    demo: async (role = 'admin') => {
      const agent = visitor();
      await agent.post('/api/auth/demo').send({ role }).expect(200);
      return agent;
    },
    stop: async () => {
      await mongoose.disconnect();
      await mongo.stop();
    },
  };
};

export const samples = {
  workers: { workerId: 'W-900', name: 'Test Worker', role: 'Loader', type: 'Contract', status: 'Active' },
  products: { productId: 'P-900', name: 'Test Brick', price: 'Rs. 1', image: '/x.webp', desc: 'Test' },
  suppliers: { vendorName: 'V', companyName: 'C', contactPerson: 'P', email: 'v@example.com', phone: '+92 300 1234567', primaryCategory: 'Clay', supplyType: 'Raw Material', status: 'Active' },
  production: { date: '2026-01-01', batchId: 'B-900', rawMaterial: 1, bricksShaped: 10, bricksFired: 10, qcPassed: 'Pending', rejectionRate: 0, status: 'QC INSPECTION' },
  finance: { transactionId: 'T-900', date: '2026-01-01', description: 'Test', type: 'Income', amount: 10 },
  sales: { orderId: 'ORD-900', customer: 'Test', qty: 10, amount: 100, status: 'Pending' },
  transport: { truckId: 'TK-900', driverName: 'Test', status: 'Available' },
};

export const order = { companyName: 'Co', contactPerson: 'Me', email: 'me@example.com', phone: '+92 300 1234567', productId: 'P-001', units: 20000 };
export const contact = { firstName: 'A', lastName: 'B', email: 'a@example.com', subject: 'Hi', message: 'Hello' };
