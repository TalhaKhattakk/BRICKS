import createCrud from '../utils/crud.js';
import { financeSchema } from '../utils/schemas.js';

export const {
  list: getFinances,
  create: createFinance,
  update: updateFinance,
  remove: deleteFinance,
} = createCrud({ model: 'Finance', label: 'Transaction', schema: financeSchema });
