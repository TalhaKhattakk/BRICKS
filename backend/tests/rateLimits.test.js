import { test, before, after } from 'node:test';
import { startTestApp } from './helpers.js';

let t;
before(async () => { t = await startTestApp({ rateLimited: true }); });
after(() => t.stop());

test('repeated failed logins are blocked', async () => {
  const attempt = () => t.visitor().post('/api/auth/login').send({ email: 'a@example.com', password: 'wrong' });
  for (let i = 0; i < 10; i += 1) await attempt().expect(401);
  await attempt().expect(429);
});

test('signup emails are limited', async () => {
  const attempt = (i) => t.visitor().post('/api/auth/signup').send({ email: `u${i}@example.com`, password: 'long enough password' });
  for (let i = 0; i < 5; i += 1) await attempt(i).expect(201);
  await attempt(6).expect(429);
});

test('one visitor cannot use up the demo slots, but can keep switching roles', async () => {
  const visitor = t.visitor();
  await visitor.post('/api/auth/demo').send({ role: 'admin' }).expect(200);
  for (let i = 0; i < 9; i += 1) await t.visitor().post('/api/auth/demo').send({ role: 'admin' }).expect(200);
  await t.visitor().post('/api/auth/demo').send({ role: 'admin' }).expect(429);
  await visitor.post('/api/auth/demo').send({ role: 'customer' }).expect(200);
});
