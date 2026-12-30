import HttpError from '../utils/httpError.js';
import { orderSchema, orderUpdateSchema } from '../utils/schemas.js';
import { updateOrderRecord } from '../services/fulfilment.js';

export const createOrderQuote = async (req, res) => {
  const { productId, ...data } = orderSchema.parse(req.body);
  const product = await req.store.Product.findOne({ productId });
  if (!product) throw new HttpError(400, 'That product is no longer available');

  await req.store.OrderQuote.create({
    ...data,
    product: product.name,
    quantity: data.units.toLocaleString('en-US'),
    // The owner comes from the session, never from the request body
    userId: req.user?._id ?? null,
  });
  res.status(201).json({ message: 'Quote requested successfully' });
};

export const getMyOrders = async (req, res) => {
  res.json(await req.store.OrderQuote.find({ userId: req.user._id }));
};

export const getOrderQuotes = async (req, res) => {
  res.json(await req.store.OrderQuote.find());
};

export const updateOrderStatus = async (req, res) => {
  res.json(await updateOrderRecord(req.store, req.params.id, orderUpdateSchema.parse(req.body)));
};

export const deleteOrderQuote = async (req, res) => {
  const order = await req.store.OrderQuote.deleteById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  res.json({ message: 'Order deleted successfully' });
};

export const getUnreadOrdersCount = async (req, res) => {
  res.json({ count: await req.store.OrderQuote.count({ isRead: false }) });
};

export const markOrdersAsRead = async (req, res) => {
  await req.store.OrderQuote.updateMany({ isRead: false }, { isRead: true });
  res.json({ message: 'Notifications marked as read' });
};
