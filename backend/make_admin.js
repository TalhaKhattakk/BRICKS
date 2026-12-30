// Gives one verified account the admin role: npm run make-admin -- someone@example.com
import mongoose from 'mongoose';
import env from './config/env.js';
import User from './models/User.js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Usage: npm run make-admin -- <email>');
  process.exit(1);
}

await mongoose.connect(env.mongoUri);
const user = await User.findOneAndUpdate({ email, isVerified: true }, { $set: { role: 'admin' } });
console.log(user ? `${email} is now an admin.` : `No verified account found for ${email}.`);
await mongoose.disconnect();
process.exit(user ? 0 : 1);
