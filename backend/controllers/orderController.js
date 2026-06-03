import OrderQuote from '../models/OrderQuote.js';

export const createOrderQuote = async (req, res) => {
  try {
    const { companyName, contactPerson, email, phone, product, quantity, location, description, userId } = req.body;
    
    const orderQuote = new OrderQuote({
      companyName, contactPerson, email, phone, product, quantity, location, description, isRead: false,
      userId: userId || null
    });

    await orderQuote.save();
    res.status(201).json({ message: 'Quote requested successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await OrderQuote.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getOrderQuotes = async (req, res) => {
  try {
    const quotes = await OrderQuote.find().sort({ createdAt: -1 });
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status, totalPrice } = req.body;
    const updateData = {};
    if (status) updateData.status = status;
    if (totalPrice !== undefined) updateData.totalPrice = totalPrice;

    const order = await OrderQuote.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!order) {
      return res.status(404).json({ message: 'Order quote not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export const deleteOrderQuote = async (req, res) => {
  try {
    const order = await OrderQuote.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order quote not found' });
    }
    res.json({ message: 'Order quote deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUnreadOrdersCount = async (req, res) => {
  try {
    const count = await OrderQuote.countDocuments({ isRead: false });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markOrdersAsRead = async (req, res) => {
  try {
    await OrderQuote.updateMany({ isRead: false }, { $set: { isRead: true } });
    res.json({ message: 'Notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
