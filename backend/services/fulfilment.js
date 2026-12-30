import HttpError from '../utils/httpError.js';
import { today } from '../utils/dates.js';

// Keeps customer orders, sales and the finance ledger in step:
//   accepted order  -> sale in production
//   delivered sale  -> income in the ledger (removed again if the delivery is undone)

const incomeId = (saleOrderId) => `SALE-${saleOrderId}`;

const SALE_STATUS_TO_ORDER = {
  'In Production': 'Processing',
  Dispatched: 'Processing',
  Delivered: 'Delivered',
  Cancelled: 'Rejected',
};

const removeIncome = (store, saleOrderId) => store.Finance.deleteMany({ transactionId: incomeId(saleOrderId) });

const syncIncome = async (store, sale) => {
  if (sale.status !== 'Delivered') return removeIncome(store, sale.orderId);

  const existing = await store.Finance.findOne({ transactionId: incomeId(sale.orderId) });
  if (existing) return store.Finance.updateById(existing._id, { amount: sale.amount });
  return store.Finance.create({
    transactionId: incomeId(sale.orderId),
    date: today(),
    description: `Payment for ${sale.orderId} from ${sale.customer}`,
    type: 'Income',
    amount: sale.amount,
  });
};

export const createSaleRecord = async (store, data) => {
  const sale = await store.Sale.create(data);
  await syncIncome(store, sale);
  return sale;
};

export const updateSaleRecord = async (store, id, data) => {
  const before = await store.Sale.findById(id);
  if (!before) throw new HttpError(404, 'Sale order not found');

  const sale = await store.Sale.updateById(id, data);
  if (before.orderId !== sale.orderId) await removeIncome(store, before.orderId);
  await syncIncome(store, sale);

  const status = SALE_STATUS_TO_ORDER[sale.status];
  await store.OrderQuote.updateMany({ saleOrderId: before.orderId }, {
    saleOrderId: sale.orderId,
    totalPrice: sale.amount,
    ...(status && { status }),
  });
  return sale;
};

export const deleteSaleRecord = async (store, id) => {
  const sale = await store.Sale.deleteById(id);
  if (!sale) throw new HttpError(404, 'Sale order not found');
  await removeIncome(store, sale.orderId);
  await store.OrderQuote.updateMany({ saleOrderId: sale.orderId }, { saleOrderId: '' });
};

const unitsOf = (order) => order.units || Number(/\d[\d,]*/.exec(order.quantity || '')?.[0].replace(/,/g, '')) || 1;

const saleStatusFor = (orderStatus, current) => {
  if (orderStatus === 'Delivered') return 'Delivered';
  if (orderStatus === 'Rejected') return 'Cancelled';
  // Accepting an order again must not pull a dispatched sale back into production
  if (orderStatus === 'Processing') return current === 'Dispatched' ? current : 'In Production';
  return 'Pending';
};

export const updateOrderRecord = async (store, id, changes) => {
  const before = await store.OrderQuote.findById(id);
  if (!before) throw new HttpError(404, 'Order not found');

  const next = { ...before, ...changes };
  const accepted = ['Processing', 'Delivered'].includes(next.status);
  if (accepted && !(next.totalPrice > 0)) {
    throw new HttpError(400, 'Set the total order value before accepting this order');
  }

  const sale = before.saleOrderId && await store.Sale.findOne({ orderId: before.saleOrderId });
  if (sale) {
    const updated = await store.Sale.updateById(sale._id, {
      status: saleStatusFor(next.status, sale.status),
      ...(next.totalPrice > 0 && { amount: next.totalPrice }),
    });
    await syncIncome(store, updated);
  } else if (accepted) {
    const created = await createSaleRecord(store, {
      orderId: `WEB-${String(before._id).slice(-6).toUpperCase()}`,
      customer: before.companyName,
      qty: unitsOf(before),
      amount: next.totalPrice,
      status: saleStatusFor(next.status),
    });
    changes = { ...changes, saleOrderId: created.orderId };
  }
  return store.OrderQuote.updateById(id, changes);
};
