const SOURCES = [
  { model: 'OrderQuote', type: 'Order', path: '/admin/orders', fields: ['companyName', 'contactPerson', 'email', 'product'], title: (r) => r.companyName, detail: (r) => `${r.product} · ${r.status}` },
  { model: 'Sale', type: 'Sale', path: '/admin/sales', fields: ['orderId', 'customer'], title: (r) => r.orderId, detail: (r) => `${r.customer} · ${r.status}` },
  { model: 'Worker', type: 'Worker', path: '/admin/workers', fields: ['workerId', 'name', 'role'], title: (r) => r.name, detail: (r) => `${r.workerId} · ${r.role}` },
  { model: 'Production', type: 'Batch', path: '/admin/production', fields: ['batchId', 'status'], title: (r) => r.batchId, detail: (r) => `${r.date} · ${r.status}` },
  { model: 'Product', type: 'Product', path: '/admin/products', fields: ['productId', 'name', 'tag'], title: (r) => r.name, detail: (r) => r.productId },
  { model: 'Supplier', type: 'Supplier', path: '/admin/suppliers', fields: ['supplierId', 'vendorName', 'companyName', 'primaryCategory'], title: (r) => r.vendorName, detail: (r) => r.primaryCategory },
  { model: 'Transport', type: 'Vehicle', path: '/admin/transport', fields: ['truckId', 'driverName', 'assignedOrder'], title: (r) => r.truckId, detail: (r) => `${r.driverName} · ${r.status}` },
  { model: 'Finance', type: 'Transaction', path: '/admin/finance', fields: ['transactionId', 'description'], title: (r) => r.transactionId, detail: (r) => r.description },
];

export const search = async (req, res) => {
  const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
  if (query.length < 2) return res.json([]);

  const pattern = { $regex: query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const groups = await Promise.all(SOURCES.map(async ({ model, type, path, fields, title, detail }) => {
    const rows = await req.store[model].find({ $or: fields.map((field) => ({ [field]: pattern })) }, { limit: 3 });
    return rows.map((row) => ({ id: String(row._id), type, path, title: title(row), detail: detail(row) }));
  }));
  res.json(groups.flat());
};
