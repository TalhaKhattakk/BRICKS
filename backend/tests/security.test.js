import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { startTestApp, samples, contact, order, PASSWORD } from './helpers.js';

let t;
before(async () => { t = await startTestApp(); });
after(() => t.stop());

const adminPaths = ['contacts', 'orders', 'orders/unread', 'dashboard/stats', 'settings', 'search?q=ab',
  'workers', 'suppliers', 'production', 'finance', 'sales', 'transport'];

test('admin data is closed to visitors and customers', async () => {
  const customer = await t.signIn('customer');
  for (const path of adminPaths) {
    await t.visitor().get(`/api/${path}`).expect(401);
    await customer.get(`/api/${path}`).expect(403);
  }
  await customer.post('/api/products').send(samples.products).expect(403);
  await customer.delete('/api/contacts/65d000000000000000000009').expect(403);
});

test('admins can create, edit and delete every kind of record', async () => {
  const admin = await t.signIn('admin');
  for (const [path, sample] of Object.entries(samples)) {
    const { body } = await admin.post(`/api/${path}`).send(sample).expect(201);
    await admin.put(`/api/${path}/${body._id}`).send(sample).expect(200);
    if (path !== 'suppliers') await admin.post(`/api/${path}`).send(sample).expect(409); // IDs are unique
    await admin.delete(`/api/${path}/${body._id}`).expect(200);
    await admin.delete(`/api/${path}/${body._id}`).expect(404);
  }
});

test('forged, expired and unsigned sessions are ignored', async () => {
  const user = await t.User.findOne({ email: 'admin@example.com' });
  const payload = { kind: 'user', id: String(user._id), version: 0 };
  const cookies = [
    jwt.sign(payload, 'a secret this server does not use'),
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: -10 }),
    jwt.sign(payload, '', { algorithm: 'none' }),
    'nonsense',
  ];
  for (const cookie of cookies) {
    await t.visitor().get('/api/workers').set('Cookie', `bricks_session=${cookie}`).expect(401);
  }
});

test('the session cookie is hidden from scripts and never in the response body', async () => {
  const res = await t.visitor().post('/api/auth/login').send({ email: 'admin@example.com', password: PASSWORD }).expect(200);
  assert.match(res.headers['set-cookie'][0], /HttpOnly/);
  assert.match(res.headers['set-cookie'][0], /SameSite=Lax/);
  assert.equal(res.body.token, undefined);
  assert.equal(res.body.user.password, undefined);
});

test('deleting an account ends its session', async () => {
  const agent = await t.signIn('admin', 'gone@example.com');
  await agent.get('/api/workers').expect(200);
  await t.User.deleteOne({ email: 'gone@example.com' });
  await agent.get('/api/contacts').expect(401);
});

test('changing a password needs the current one and signs out other devices', async () => {
  const one = await t.signIn('customer', 'pw@example.com');
  const two = await t.signIn('customer', 'pw@example.com');
  await one.put('/api/auth/profile').send({ password: 'another good one' }).expect(400);
  await one.put('/api/auth/profile').send({ password: 'another good one', currentPassword: 'wrong' }).expect(400);
  await one.put('/api/auth/profile').send({ password: 'another good one', currentPassword: PASSWORD }).expect(200);
  await one.get('/api/orders/my-orders').expect(200);
  await two.get('/api/orders/my-orders').expect(401);
});

test('query operators and bad input are rejected without leaking internals', async () => {
  await t.visitor().post('/api/auth/login').send({ email: { $ne: null }, password: 'x' }).expect(400);
  await t.visitor().post('/api/auth/login').send({ email: 'admin@example.com', password: { $gt: '' } }).expect(400);
  const short = await t.visitor().post('/api/auth/signup').send({ email: 'x@example.com', password: '123' }).expect(400);
  assert.deepEqual(Object.keys(short.body), ['message']);
  const broken = await t.visitor().post('/api/contacts').set('Content-Type', 'application/json').send('{"a":').expect(400);
  assert.deepEqual(broken.body, { message: 'Invalid request' });
  await (await t.signIn('admin')).put('/api/workers/not-an-id').send({ name: 'x' }).expect(400);
});

test('signup does not reveal existing accounts, and signup cannot set a role', async () => {
  const fresh = await t.visitor().post('/api/auth/signup').send({ email: 'new@example.com', password: PASSWORD, role: 'admin', isVerified: true }).expect(201);
  const taken = await t.visitor().post('/api/auth/signup').send({ email: 'admin@example.com', password: PASSWORD }).expect(201);
  assert.deepEqual(fresh.body, taken.body);
  const user = await t.User.findOne({ email: 'new@example.com' });
  assert.equal(user.role, 'customer');
  assert.equal(user.isVerified, false);
});

test('signup, verify, log in, then reset the password using the emailed links', async () => {
  const links = [];
  const { log } = console;
  console.log = (line) => links.push(line);
  try {
    const email = 'flow@example.com';
    const tokenFrom = async () => {
      await new Promise((resolve) => { setTimeout(resolve, 150); });
      return /([a-f0-9]{64})$/.exec(links.at(-1))[1];
    };
    await t.visitor().post('/api/auth/signup').send({ email, password: PASSWORD }).expect(201);
    const verify = await tokenFrom();
    assert.match(links.at(-1), /http:\/\/localhost:5173\/verify\//);
    await t.visitor().post('/api/auth/login').send({ email, password: PASSWORD }).expect(403);
    await t.visitor().post('/api/auth/verify').send({ token: verify, password: PASSWORD }).expect(200);
    await t.visitor().post('/api/auth/verify').send({ token: verify, password: PASSWORD }).expect(400);
    const agent = await t.signIn('customer', email);

    await t.visitor().post('/api/auth/forgot-password').send({ email }).expect(200);
    const reset = await tokenFrom();
    await t.visitor().post('/api/auth/reset-password').send({ token: reset, password: 'brand new password' }).expect(200);
    await t.visitor().post('/api/auth/reset-password').send({ token: reset, password: 'brand new password' }).expect(400);
    await agent.get('/api/orders/my-orders').expect(401);
    await t.visitor().post('/api/auth/login').send({ email, password: 'brand new password' }).expect(200);
  } finally {
    console.log = log;
  }
});

test('an order belongs to whoever placed it, whatever the request claims', async () => {
  await t.liveModels.Product.create({ ...samples.products, productId: 'P-001', name: 'Red Bricks' });
  const victim = await t.User.findOne({ email: 'customer@example.com' });
  await t.visitor().post('/api/orders').send({ ...order, userId: victim._id, status: 'Delivered', totalPrice: 5 }).expect(201);
  const saved = await t.liveModels.OrderQuote.findOne();
  assert.equal(saved.userId, null);
  assert.equal(saved.status, 'Pending');
  assert.equal(saved.totalPrice, 0);

  const customer = await t.signIn('customer');
  assert.equal((await customer.get('/api/orders/my-orders')).body.length, 0);
  await customer.post('/api/orders').send(order).expect(201);
  assert.equal((await customer.get('/api/orders/my-orders')).body.length, 1);
  await customer.post('/api/orders').send({ ...order, units: -5 }).expect(400);
  await customer.post('/api/orders').send({ ...order, productId: 'nope' }).expect(400);
});

test('order updates reject unknown statuses and negative prices', async () => {
  const admin = await t.signIn('admin');
  const [first] = (await admin.get('/api/orders')).body;
  await admin.put(`/api/orders/${first._id}`).send({ status: 'BANANA' }).expect(400);
  await admin.put(`/api/orders/${first._id}`).send({ totalPrice: -1 }).expect(400);
});

test('only our own website may call the API from another origin', async () => {
  const res = await t.visitor().get('/api/products').set('Origin', 'https://evil.example').expect(200);
  assert.notEqual(res.headers['access-control-allow-origin'], 'https://evil.example');
  assert.notEqual(res.headers['access-control-allow-origin'], '*');
  assert.ok(res.headers['x-content-type-options']);
  assert.equal(res.headers['x-powered-by'], undefined);
});

test('visitors can send a contact message', async () => {
  await t.visitor().post('/api/contacts').send(contact).expect(201);
  const admin = await t.signIn('admin');
  const [message] = (await admin.get('/api/contacts')).body;
  const { body } = await admin.put(`/api/contacts/${message._id}`).send({ status: 'Read', message: 'tampered' }).expect(200);
  assert.equal(body.status, 'Read');
  assert.equal(body.message, contact.message);
});

// Captures the links that would be emailed
const withLinks = async (run) => {
  const links = [];
  const { log } = console;
  console.log = (line) => links.push(line);
  try {
    await run(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 150); });
      return /([a-f0-9]{64})$/.exec(links.at(-1))[1];
    });
  } finally {
    console.log = log;
  }
};

test('a link created by someone else\'s signup cannot hand them the account', async () => {
  await withLinks(async (lastToken) => {
    const email = 'victim@example.com';
    await t.visitor().post('/api/auth/signup').send({ email, password: 'the victims password' }).expect(201);
    await t.visitor().post('/api/auth/signup').send({ email, password: 'the attackers password' }).expect(201);
    const token = await lastToken(); // the victim receives this one and clicks it
    await t.visitor().post('/api/auth/verify').send({ token }).expect(400);
    await t.visitor().post('/api/auth/verify').send({ token, password: 'the victims password' }).expect(400);
    assert.equal((await t.User.findOne({ email })).isVerified, false);
    await t.visitor().post('/api/auth/login').send({ email, password: 'the attackers password' }).expect(403);
  });
});

test('logging out ends the session on the server, not just in the browser', async () => {
  const agent = await t.signIn('customer', 'leaver@example.com');
  const login = await t.visitor().post('/api/auth/login').send({ email: 'leaver@example.com', password: PASSWORD });
  const stolen = login.headers['set-cookie'][0].split(';')[0];
  await t.visitor().get('/api/orders/my-orders').set('Cookie', stolen).expect(200);
  await agent.post('/api/auth/logout').expect(200);
  await t.visitor().get('/api/orders/my-orders').set('Cookie', stolen).expect(401);
});

test('changing the password cancels reset links sent earlier', async () => {
  await withLinks(async (lastToken) => {
    const email = 'changer@example.com';
    const agent = await t.signIn('customer', email);
    await t.visitor().post('/api/auth/forgot-password').send({ email }).expect(200);
    const token = await lastToken();
    await agent.put('/api/auth/profile').send({ currentPassword: PASSWORD, password: 'a different password' }).expect(200);
    await t.visitor().post('/api/auth/reset-password').send({ token, password: 'attacker password' }).expect(400);
  });
});

test('other websites cannot start changes', async () => {
  const agent = await t.signIn('admin');
  const attempt = (site, origin) => agent.post('/api/workers').set({ 'Sec-Fetch-Site': site, Origin: origin }).send({});
  await attempt('cross-site', 'https://evil.example').expect(403);
  await attempt('same-site', 'https://other.localhost').expect(403);
  await attempt('same-origin', 'http://localhost:5173').expect(400); // allowed through to validation
});

test('replies carry security headers and are never cached', async () => {
  const { headers } = await t.visitor().get('/api/products').expect(200);
  assert.match(headers['content-security-policy'], /script-src 'self';/);
  assert.match(headers['content-security-policy'], /frame-ancestors 'none'/);
  assert.equal(headers['x-content-type-options'], 'nosniff');
  assert.equal(headers['cache-control'], 'no-store');
  assert.equal(headers['x-powered-by'], undefined);
  assert.ok(headers['strict-transport-security']);
});
