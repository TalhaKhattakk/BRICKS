import crypto from 'node:crypto';
import env from '../config/env.js';
import RateLimit from '../models/RateLimit.js';

// Keeps rate limit counts in the database, so every copy of the app shares them
// and a restart doesn't clear them.
export default class DatabaseRateLimitStore {
  constructor(name) {
    this.prefix = `${name}:`; // also tells the library which counters are separate
    this.localKeys = false;
  }

  init({ windowMs }) {
    this.windowMs = windowMs;
  }

  // Keys are IP or email addresses, so only a keyed hash is stored
  idFor(key) {
    return `${this.prefix}${crypto.createHmac('sha256', env.jwtSecret).update(key).digest('hex')}`;
  }

  async increment(key) {
    const active = { $gt: ['$expiresAt', '$$NOW'] };
    const count = () => RateLimit.findOneAndUpdate({ _id: this.idFor(key) }, [{ $set: {
      hits: { $cond: [active, { $add: ['$hits', 1] }, 1] },
      expiresAt: { $cond: [active, '$expiresAt', new Date(Date.now() + this.windowMs)] },
    } }], { upsert: true, returnDocument: 'after', updatePipeline: true });

    const record = await count().catch((error) => {
      if (error.code === 11000) return count(); // two first requests arrived together
      throw error;
    });
    return { totalHits: record.hits, resetTime: record.expiresAt };
  }

  async decrement(key) {
    await RateLimit.updateOne({ _id: this.idFor(key), hits: { $gt: 0 } }, { $inc: { hits: -1 } });
  }

  async resetKey(key) {
    await RateLimit.deleteOne({ _id: this.idFor(key) });
  }
}
