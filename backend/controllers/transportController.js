import Transport from '../models/Transport.js';

export const getTransports = async (req, res) => {
  try {
    const transports = await Transport.find().sort({ createdAt: -1 });
    res.json(transports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTransport = async (req, res) => {
  try {
    const { truckId, driverName, status, assignedOrder, deliveryStatus } = req.body;
    
    const existing = await Transport.findOne({ truckId });
    if (existing) {
      return res.status(400).json({ message: 'Truck ID already exists' });
    }

    const transport = new Transport({
      truckId, driverName, status, assignedOrder, deliveryStatus
    });

    await transport.save();
    res.status(201).json(transport);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTransport = async (req, res) => {
  try {
    const transport = await Transport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!transport) {
      return res.status(404).json({ message: 'Transport not found' });
    }
    res.json(transport);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteTransport = async (req, res) => {
  try {
    const transport = await Transport.findByIdAndDelete(req.params.id);
    if (!transport) {
      return res.status(404).json({ message: 'Transport not found' });
    }
    res.json({ message: 'Transport deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
