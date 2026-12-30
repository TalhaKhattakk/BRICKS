import { saleSchema } from '../utils/schemas.js';
import { createSaleRecord, updateSaleRecord, deleteSaleRecord } from '../services/fulfilment.js';

export const getSales = async (req, res) => {
  res.json(await req.store.Sale.find());
};

export const createSale = async (req, res) => {
  res.status(201).json(await createSaleRecord(req.store, saleSchema.parse(req.body)));
};

export const updateSale = async (req, res) => {
  res.json(await updateSaleRecord(req.store, req.params.id, saleSchema.partial().parse(req.body)));
};

export const deleteSale = async (req, res) => {
  await deleteSaleRecord(req.store, req.params.id);
  res.json({ message: 'Sale order deleted successfully' });
};
