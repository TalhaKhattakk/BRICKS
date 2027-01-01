import crypto from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import DatabaseRateLimitStore from '../services/rateLimitStore.js';

const MINUTE = 60 * 1000;

const limiter = (name, limit, minutes, extra = {}) => rateLimit({
  windowMs: minutes * MINUTE,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please wait a few minutes and try again.' },
  store: new DatabaseRateLimitStore(name),
  ...extra,
});

// Counts per email address as well as per visitor, so spreading an attack over many IPs doesn't help
const byEmail = (req) => crypto.createHash('sha256')
  .update(String(req.body?.email ?? '').trim().toLowerCase()).digest('hex');

const createRateLimits = () => ({
  // A coarse guard on every request, so it is counted in memory to spare the database
  api: limiter('api', 1000, 15, { store: undefined }),
  login: [
    limiter('login-ip', 10, 15, { skipSuccessfulRequests: true }),
    limiter('login-email', 30, 15, { skipSuccessfulRequests: true, keyGenerator: byEmail }),
  ],
  email: [limiter('email-ip', 5, 60), limiter('email-address', 5, 60, { keyGenerator: byEmail })],
  token: limiter('token', 20, 15),
  form: limiter('form', 10, 60),
  demo: limiter('demo', 30, 15),
  // New sandboxes only; switching role or resetting reuses the visitor's own
  newDemo: limiter('new-demo', 10, 60, { skip: (req) => Boolean(req.demoSession) }),
});

export default createRateLimits;
