// Adds the starting catalogue: npm run seed
import mongoose from 'mongoose';
import env from './config/env.js';
import { seedProducts } from './services/catalog.js';

await mongoose.connect(env.mongoUri);
const { added, total } = await seedProducts();
console.log(`${added} products added, ${total - added} already there.`);
await mongoose.disconnect();
