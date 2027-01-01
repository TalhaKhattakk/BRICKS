import Product from '../models/Product.js';
import products from '../data/products.js';

// Adds the starting catalogue. Products that already exist are left as they are,
// so it is safe to run again, even from two copies of the app at once.
export const seedProducts = async () => {
  let added = 0;
  for (const product of products) {
    if (await Product.exists({ productId: product.productId })) continue;
    try {
      await Product.create(product);
      added += 1;
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }
  return { added, total: products.length };
};
