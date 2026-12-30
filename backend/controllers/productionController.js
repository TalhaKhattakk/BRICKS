import createCrud from '../utils/crud.js';
import { productionSchema } from '../utils/schemas.js';

export const {
  list: getProductions,
  create: createProduction,
  update: updateProduction,
  remove: deleteProduction,
} = createCrud({ model: 'Production', label: 'Production record', schema: productionSchema });
