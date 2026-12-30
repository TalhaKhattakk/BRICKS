// Adds the starting catalogue: npm run seed
// Products that already exist are left as they are, so it is safe to run again.
import mongoose from 'mongoose';
import env from './config/env.js';
import Product from './models/Product.js';
import products from './data/products.js';

await mongoose.connect(env.mongoUri);
let added = 0;
for (const product of products) {
  if (!(await Product.exists({ productId: product.productId }))) {
    await Product.create(product);
    added += 1;
  }
}
console.log(`${added} products added, ${products.length - added} already there.`);
await mongoose.disconnect();
