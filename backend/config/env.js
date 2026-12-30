import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const isProduction = process.env.NODE_ENV === 'production';
const problems = [];

const jwtSecret = process.env.JWT_SECRET || '';
if (jwtSecret.length < 32) {
  problems.push('JWT_SECRET must be set to a random string of at least 32 characters.');
}
if (isProduction && !process.env.MONGO_URI) problems.push('MONGO_URI must be set in production.');
if (isProduction && !process.env.CLIENT_URL) problems.push('CLIENT_URL must be set in production.');

if (problems.length) {
  throw new Error(`Invalid configuration:\n - ${problems.join('\n - ')}\nSee .env.example.`);
}

const env = {
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bricks_auth',
  jwtSecret,
  // Public address of the website. Used in email links and as the only allowed cross-origin caller.
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
  // Number of reverse proxies in front of the API, so rate limits see the visitor's real IP.
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  emailUser: process.env.EMAIL_USER || '',
  emailPass: process.env.EMAIL_PASS || '',
  demo: {
    enabled: process.env.DEMO_ENABLED !== 'false',
    dbName: process.env.DEMO_DB_NAME || 'bricks_demo',
    maxSessions: Number(process.env.DEMO_MAX_SESSIONS) || 200,
    lifetimeMs: 2 * 60 * 60 * 1000,
  },
};

export default env;
