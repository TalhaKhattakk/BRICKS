import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import request from 'supertest';

// The Vercel entry point: no port, a database that is connected on the first request.
let mongo;
let server;

before(async () => {
  mongo = await MongoMemoryServer.create();
  delete process.env.MONGO_URI;
  delete process.env.CLIENT_URL;
  Object.assign(process.env, {
    NODE_ENV: 'production',
    VERCEL: '1',
    VERCEL_PROJECT_PRODUCTION_URL: 'bricks.example.com',
    MONGODB_URI: mongo.getUri('bricks_hosted'),
    JWT_SECRET: 'test-only-secret-that-is-long-enough-to-be-accepted',
  });
  const { default: handler } = await import('../vercel.js');
  server = http.createServer(handler);
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('simultaneous first requests share one connection and one starting catalogue', async () => {
  const replies = await Promise.all(Array.from({ length: 5 }, () => request(server).get('/api/products')));
  replies.forEach((reply) => assert.equal(reply.status, 200));
  assert.ok(replies[0].body.length > 0);
  const ids = replies[0].body.map((product) => product.productId);
  assert.equal(new Set(ids).size, ids.length);
});

test('the site address and the proxy setting come from Vercel', async () => {
  const { default: env } = await import('../config/env.js');
  assert.equal(env.clientUrl, 'https://bricks.example.com');
  assert.equal(env.trustProxy, 1);
});

test('a database in use is not given the starting catalogue again', async () => {
  const { default: Product } = await import('../models/Product.js');
  const { default: User } = await import('../models/User.js');
  // A fresh copy of the module behaves like a newly started copy of the app
  const startAgain = async (n) => (await import(`../services/database.js?copy=${n}`)).connectDatabase();

  await Product.deleteMany({});
  await startAgain(1);
  assert.ok(await Product.countDocuments() > 0); // empty database: filled

  await Product.deleteMany({});
  await User.create({ email: 'owner@example.com', password: 'correct horse battery', role: 'admin', isVerified: true });
  await startAgain(2);
  assert.equal(await Product.countDocuments(), 0);
});

test('rate limits are shared by every copy of the app and store no address', async () => {
  const { default: Store } = await import('../services/rateLimitStore.js');
  const { default: RateLimit } = await import('../models/RateLimit.js');
  const copies = [new Store('shared'), new Store('shared')];
  copies.forEach((copy) => copy.init({ windowMs: 60000 }));

  const results = await Promise.all(Array.from({ length: 10 }, (_, i) => copies[i % 2].increment('203.0.113.7')));
  assert.equal(Math.max(...results.map((r) => r.totalHits)), 10);
  assert.ok(!JSON.stringify(await RateLimit.find().lean()).includes('203.0.113.7'));

  await RateLimit.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
  assert.equal((await copies[0].increment('203.0.113.7')).totalHits, 1); // a new window starts over
});
