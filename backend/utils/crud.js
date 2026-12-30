import HttpError from './httpError.js';

// Standard list/create/update/delete handlers for a collection.
// Express 5 passes rejected promises to the error handler, so no try/catch is needed.
const createCrud = ({ model, label, schema }) => ({
  list: async (req, res) => {
    res.json(await req.store[model].find());
  },
  create: async (req, res) => {
    res.status(201).json(await req.store[model].create(schema.parse(req.body)));
  },
  update: async (req, res) => {
    const record = await req.store[model].updateById(req.params.id, schema.partial().parse(req.body));
    if (!record) throw new HttpError(404, `${label} not found`);
    res.json(record);
  },
  remove: async (req, res) => {
    const record = await req.store[model].deleteById(req.params.id);
    if (!record) throw new HttpError(404, `${label} not found`);
    res.json({ message: `${label} deleted successfully` });
  },
});

export default createCrud;
