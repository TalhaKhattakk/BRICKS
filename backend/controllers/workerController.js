import createCrud from '../utils/crud.js';
import { workerSchema } from '../utils/schemas.js';

export const {
  list: getWorkers,
  create: createWorker,
  update: updateWorker,
  remove: deleteWorker,
} = createCrud({ model: 'Worker', label: 'Worker', schema: workerSchema });
