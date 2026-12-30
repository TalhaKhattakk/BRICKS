import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestApp, samples, order, contact, PASSWORD } from './helpers.js';

let t;
before(async () => { t = await startTestApp(); });
after(() => t.stop());

const list = async (agent, path) => (await agent.get(`/api/${path}`).expect(200)).body;
const collections = ['workers', 'suppliers', 'production', 'finance', 'sales', 'transport', 'products', 'orders', 'contacts'];

const liveRecords = async () => {
  const counts = await Promise.all(Object.values(t.liveModels).map((model) => model.countDocuments()));
  return counts.reduce((sum, count) => sum + count, 0);
};

test('one click opens a full admin demo without a password', async () => {
  const admin = await t.demo('admin');
  const { body } = await admin.get('/api/auth/session');
  assert.equal(body.user.role, 'admin');
  assert.equal(body.user.isDemo, true);
  assert.ok(new Date(body.demoExpiresAt) > new Date());
  for (const path of collections) {
    const rows = await list(admin, path);
    assert.ok(rows.length > 0, `${path} should have sample data`);
    assert.equal(rows[0].demoSession, undefined);
  }
});

test('visitors cannot see or touch each other\'s sandbox', async () => {
  const one = await t.demo();
  const two = await t.demo();
  for (const [path, sample] of Object.entries(samples)) {
    const before = (await list(two, path)).length;
    const { body } = await one.post(`/api/${path}`).send(sample).expect(201);
    assert.equal((await list(two, path)).length, before);
    await two.put(`/api/${path}/${body._id}`).send(sample).expect(404);
    await two.delete(`/api/${path}/${body._id}`).expect(404);
    await two.post(`/api/${path}`).send(sample).expect(201); // the same ID is free in their own copy
  }
  assert.equal((await one.get('/api/search?q=W-900')).body.length, 1);
});

test('the demo never reads or writes real data, and real admins never see demo data', async () => {
  await t.liveModels.Worker.create({ ...samples.workers, workerId: 'W-REAL', attendance: '1/26', earnings: '0' });
  const real = await t.liveModels.Worker.findOne();
  const before = await liveRecords();

  const admin = await t.demo();
  assert.equal((await list(admin, 'workers')).some((w) => w.workerId === 'W-REAL'), false);
  await admin.put(`/api/workers/${real._id}`).send({ name: 'Hacked' }).expect(404);
  await admin.delete(`/api/workers/${real._id}`).expect(404);
  await admin.post('/api/orders').send(order).expect(201);
  await admin.post('/api/contacts').send(contact).expect(201);
  await admin.put('/api/settings').send({ plantName: 'Mine', monthlyCapacity: 5, lowStockLevel: 1 }).expect(200);
  await admin.put('/api/orders/mark-read').expect(200);
  assert.equal(await liveRecords(), before);
  assert.equal(await t.User.countDocuments(), 0);

  const owner = await t.signIn('admin');
  assert.deepEqual((await list(owner, 'workers')).map((w) => w.workerId), ['W-REAL']);
});

test('a request cannot name another session to escape its sandbox', async () => {
  const one = await t.demo();
  const two = await t.demo();
  const [session] = await t.DemoSession.find().sort({ createdAt: -1 });
  const before = (await list(two, 'workers')).length;
  await one.post('/api/workers').send({ ...samples.workers, workerId: 'W-901', demoSession: session._id, expiresAt: '2099-01-01' }).expect(201);
  assert.equal((await list(two, 'workers')).length, before);
});

test('customer demo sees only customer pages, and switching role keeps the same sandbox', async () => {
  const agent = await t.demo('customer');
  await agent.get('/api/workers').expect(403);
  const mine = await list(agent, 'orders/my-orders');
  assert.equal(mine.length, 3);
  await agent.post('/api/orders').send({ ...order, companyName: 'Switch Test' }).expect(201);
  assert.equal((await list(agent, 'orders/my-orders')).length, 4);

  await agent.post('/api/auth/demo').send({ role: 'admin' }).expect(200);
  assert.ok((await list(agent, 'orders')).some((o) => o.companyName === 'Switch Test'));
});

test('an accepted order becomes a sale, then income, and undoing it reverses the ledger', async () => {
  const admin = await t.demo();
  const target = (await list(admin, 'orders')).find((o) => o.status === 'Pending');
  await admin.put(`/api/orders/${target._id}`).send({ status: 'Processing' }).expect(400); // no price yet
  const { body: accepted } = await admin.put(`/api/orders/${target._id}`).send({ status: 'Processing', totalPrice: 900000 }).expect(200);

  const findSale = async () => (await list(admin, 'sales')).find((s) => s.orderId === accepted.saleOrderId);
  const income = async () => (await list(admin, 'finance')).filter((f) => f.transactionId === `SALE-${accepted.saleOrderId}`);
  let sale = await findSale();
  assert.equal(sale.status, 'In Production');
  assert.equal(sale.qty, target.units);
  assert.equal((await income()).length, 0);

  const stockBefore = (await list(admin, 'dashboard/stats')).stock.available;
  await admin.put(`/api/sales/${sale._id}`).send({ status: 'Delivered' }).expect(200);
  await admin.put(`/api/sales/${sale._id}`).send({ status: 'Delivered' }).expect(200);
  assert.deepEqual((await income()).map((f) => f.amount), [900000]);
  assert.equal((await list(admin, 'orders')).find((o) => o._id === target._id).status, 'Delivered');
  assert.equal((await list(admin, 'dashboard/stats')).stock.available, stockBefore - target.units);

  await admin.put(`/api/orders/${target._id}`).send({ status: 'Rejected' }).expect(200);
  sale = await findSale();
  assert.equal(sale.status, 'Cancelled');
  assert.equal((await income()).length, 0);
});

test('the dashboard figures match the records behind them', async () => {
  const admin = await t.demo();
  const [stats, finance, workers, production, sales] = await Promise.all(
    ['dashboard/stats?days=90', 'finance', 'workers', 'production', 'sales'].map((path) => list(admin, path)),
  );
  const total = (type) => finance.filter((f) => f.type === type).reduce((sum, f) => sum + f.amount, 0);
  assert.equal(stats.totalIncome, total('Income'));
  assert.equal(stats.totalExpenses, total('Expense'));
  assert.equal(stats.activeWorkers, workers.filter((w) => w.status === 'Active').length);
  assert.equal(stats.monthly.length, 6);
  const made = production.filter((p) => ['READY', 'COMPLETED'].includes(p.status)).reduce((s, p) => s + p.bricksFired * (1 - p.rejectionRate / 100), 0);
  const shipped = sales.filter((s) => ['Dispatched', 'Delivered'].includes(s.status)).reduce((s, x) => s + x.qty, 0);
  assert.equal(stats.stock.available, Math.round(made - shipped));
  assert.ok(stats.stock.available > stats.stock.lowLevel, `stock ${stats.stock.available}`);
  assert.ok(stats.bricksProduced > 0 && stats.revenue > 0 && stats.netBalance > 0);
  assert.ok(stats.production.length > 20);
});

test('reset restores the sample data for this visitor only', async () => {
  const one = await t.demo();
  const two = await t.demo();
  for (const worker of await list(one, 'workers')) await one.delete(`/api/workers/${worker._id}`).expect(200);
  await two.post('/api/workers').send(samples.workers).expect(201);
  await one.post('/api/auth/demo/reset').expect(200);
  assert.equal((await list(one, 'workers')).length, 14);
  assert.equal((await list(two, 'workers')).length, 15);
  await t.visitor().post('/api/auth/demo/reset').expect(400);
});

test('passwords are off limits in the demo but the profile can be edited', async () => {
  const agent = await t.demo('customer');
  await agent.put('/api/auth/profile').send({ password: 'something long', currentPassword: PASSWORD }).expect(403);
  await agent.put('/api/auth/profile').send({ name: 'New Name' }).expect(200);
  assert.equal((await agent.get('/api/auth/session')).body.user.name, 'New Name');
});

test('an expired demo is signed out and cannot fall through to real data', async () => {
  const agent = await t.demo();
  await t.DemoSession.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
  await agent.get('/api/workers').expect(401);
  const before = await liveRecords();
  await agent.post('/api/contacts').send(contact).expect(401);
  assert.equal(await liveRecords(), before);
  await agent.post('/api/auth/demo').send({ role: 'admin' }).expect(200);
  await agent.get('/api/workers').expect(200);
});

test('demo records carry an expiry that MongoDB cleans up', async () => {
  for (const model of [t.DemoSession, ...Object.values(t.demoModels)]) {
    const indexes = await model.collection.indexes();
    assert.ok(indexes.some((i) => i.key.expiresAt === 1 && i.expireAfterSeconds === 0), model.modelName);
  }
  assert.equal(await t.demoModels.Worker.countDocuments({ expiresAt: { $exists: false } }), 0);
});

test('a sandbox cannot be filled without limit', async () => {
  const admin = await t.demo();
  const [{ demoSession, expiresAt }] = await t.demoModels.Transport.find().sort({ _id: -1 }).limit(1).select('+demoSession +expiresAt');
  await t.demoModels.Transport.insertMany(Array.from({ length: 300 }, (_, i) => ({ ...samples.transport, truckId: `X-${i}`, demoSession, expiresAt })));
  await admin.post('/api/transport').send(samples.transport).expect(429);
});

test('leaving the demo deletes the sandbox and its session', async () => {
  const agent = await t.demo('admin');
  const cookie = (await agent.post('/api/auth/demo').send({ role: 'admin' })).headers['set-cookie'][0].split(';')[0];
  const count = async () => (await Promise.all(Object.values(t.demoModels).map((model) => model.countDocuments()))).reduce((a, b) => a + b, 0);
  const before = [await count(), await t.DemoSession.countDocuments()];
  await agent.post('/api/auth/logout').expect(200);
  assert.ok(await count() < before[0]);
  assert.equal(await t.DemoSession.countDocuments(), before[1] - 1);
  await t.visitor().get('/api/workers').set('Cookie', cookie).expect(401);
});
