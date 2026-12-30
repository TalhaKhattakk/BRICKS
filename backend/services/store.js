import { liveModels, demoModels } from '../models/index.js';
import HttpError from '../utils/httpError.js';

const DEMO_RECORD_LIMIT = 300;

const toPlain = (doc) => {
  if (!doc) return null;
  const plain = doc.toObject({ flattenMaps: true });
  delete plain.demoSession;
  delete plain.expiresAt;
  return plain;
};

// Data access for one collection. The scope is applied last in every operation, so
// nothing a request sends can reach outside it.
const createRepository = (Model, scope, { stamp = {}, limit } = {}) => {
  const within = (filter = {}) => ({ ...filter, ...scope });

  return {
    find: async (filter, { sort = { createdAt: -1 }, limit: max = 0 } = {}) =>
      (await Model.find(within(filter)).sort(sort).limit(max)).map(toPlain),
    findOne: async (filter) => toPlain(await Model.findOne(within(filter))),
    findById: async (id) => toPlain(await Model.findOne(within({ _id: id }))),
    count: (filter) => Model.countDocuments(within(filter)),
    create: async (data) => {
      if (limit && (await Model.countDocuments(scope)) >= limit) {
        throw new HttpError(429, 'This demo has reached its record limit. Reset the demo to continue.');
      }
      return toPlain(await Model.create({ ...data, ...stamp }));
    },
    insertMany: (rows) => Model.insertMany(rows.map((row) => ({ ...row, ...stamp }))),
    updateById: async (id, data) => toPlain(await Model.findOneAndUpdate(
      within({ _id: id }), { $set: data }, { returnDocument: 'after', runValidators: true },
    )),
    updateMany: (filter, data) => Model.updateMany(within(filter), { $set: data }),
    deleteById: async (id) => toPlain(await Model.findOneAndDelete(within({ _id: id }))),
    deleteMany: (filter) => Model.deleteMany(within(filter)),
    aggregate: (pipeline) => Model.aggregate([{ $match: scope }, ...pipeline]),
  };
};

const build = (models, scope, options) => Object.fromEntries(
  Object.entries(models).map(([name, Model]) => [name, createRepository(Model, scope, options)]),
);

export const liveStore = build(liveModels, {});

export const demoStore = (sessionId, expiresAt) => {
  const scope = { demoSession: String(sessionId) };
  return build(demoModels, scope, { stamp: { ...scope, expiresAt }, limit: DEMO_RECORD_LIMIT });
};
