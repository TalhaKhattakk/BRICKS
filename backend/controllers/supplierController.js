import createCrud from '../utils/crud.js';
import { supplierSchema } from '../utils/schemas.js';

const suppliers = createCrud({ model: 'Supplier', label: 'Supplier', schema: supplierSchema });

export const getSuppliers = suppliers.list;
export const updateSupplier = suppliers.update;
export const deleteSupplier = suppliers.remove;

export const createSupplier = async (req, res) => {
  const data = supplierSchema.parse(req.body);
  if (!data.supplierId) {
    // Continue from the highest number in use, so a deleted supplier's ID is never reissued to a duplicate
    const existing = await req.store.Supplier.find();
    const numbers = existing.map((s) => Number(/^S-(\d+)$/.exec(s.supplierId || '')?.[1])).filter(Boolean);
    data.supplierId = `S-${Math.max(100, ...numbers) + 1}`;
  }
  res.status(201).json(await req.store.Supplier.create(data));
};
