import crypto from 'node:crypto';
import { rateLimit } from 'express-rate-limit';

const MINUTE = 60 * 1000;

const limiter = (limit, minutes, extra = {}) => rateLimit({
  windowMs: minutes * MINUTE,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please wait a few minutes and try again.' },
  ...extra,
});

// Counts per email address as well as per visitor, so spreading an attack over many IPs doesn't help
const byEmail = (req) => crypto.createHash('sha256')
  .update(String(req.body?.email ?? '').trim().toLowerCase()).digest('hex');

const createRateLimits = () => ({
  api: limiter(1000, 15),
  login: [
    limiter(10, 15, { skipSuccessfulRequests: true }),
    limiter(30, 15, { skipSuccessfulRequests: true, keyGenerator: byEmail }),
  ],
  email: [limiter(5, 60), limiter(5, 60, { keyGenerator: byEmail })],
  token: limiter(20, 15),
  form: limiter(10, 60),
  demo: limiter(30, 15),
  // New sandboxes only; switching role or resetting reuses the visitor's own
  newDemo: limiter(10, 60, { skip: (req) => Boolean(req.demoSession) }),
});

export default createRateLimits;
