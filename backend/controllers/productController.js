import createCrud from '../utils/crud.js';
import { productSchema } from '../utils/schemas.js';

export const {
  list: getProducts,
  create: createProduct,
  update: updateProduct,
  remove: deleteProduct,
} = createCrud({ model: 'Product', label: 'Product', schema: productSchema });
