import express from 'express';
import { createOrderQuote, getOrderQuotes, updateOrderStatus, deleteOrderQuote, getUnreadOrdersCount, markOrdersAsRead, getMyOrders } from '../controllers/orderController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const orderRoutes = (limits) => {
  const router = express.Router();

  router.route('/')
    .post(limits.form, createOrderQuote) // Public create
    .get(protect, admin, getOrderQuotes);

  router.get('/my-orders', protect, getMyOrders);
  router.get('/unread', protect, admin, getUnreadOrdersCount);
  router.put('/mark-read', protect, admin, markOrdersAsRead);

  router.route('/:id')
    .put(protect, admin, updateOrderStatus)
    .delete(protect, admin, deleteOrderQuote);
  return router;
};

export default orderRoutes;
