import createCrud from '../utils/crud.js';
import { transportSchema } from '../utils/schemas.js';

export const {
  list: getTransports,
  create: createTransport,
  update: updateTransport,
  remove: deleteTransport,
} = createCrud({ model: 'Transport', label: 'Vehicle', schema: transportSchema });
