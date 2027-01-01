import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const isProduction = process.env.NODE_ENV === 'production';
const onVercel = Boolean(process.env.VERCEL);

// Vercel's MongoDB integration provides MONGODB_URI, and Vercel itself provides the site's address
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || '';
const clientUrl = process.env.CLIENT_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
const problems = [];

const jwtSecret = process.env.JWT_SECRET || '';
if (jwtSecret.length < 32) {
  problems.push('JWT_SECRET must be set to a random string of at least 32 characters.');
}
if (isProduction && !mongoUri) problems.push('MONGO_URI must be set in production.');
if (isProduction && !clientUrl) problems.push('CLIENT_URL must be set in production.');

if (problems.length) {
  throw new Error(`Invalid configuration:\n - ${problems.join('\n - ')}\nSee .env.example.`);
}

const env = {
  isProduction,
  onVercel,
  port: Number(process.env.PORT) || 5000,
  mongoUri: mongoUri || 'mongodb://127.0.0.1:27017/bricks_auth',
  jwtSecret,
  // Public address of the website. Used in email links and as the only allowed cross-origin caller.
  clientUrl: (clientUrl || 'http://localhost:5173').replace(/\/$/, ''),
  // Number of reverse proxies in front of the API, so rate limits see the visitor's real IP.
  trustProxy: Number(process.env.TRUST_PROXY ?? (onVercel ? 1 : 0)) || 0,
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
