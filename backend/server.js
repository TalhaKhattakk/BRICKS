import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import workerRoutes from './routes/workerRoutes.js';
import productRoutes from './routes/productRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import productionRoutes from './routes/productionRoutes.js';
import financeRoutes from './routes/financeRoutes.js';
import saleRoutes from './routes/saleRoutes.js';
import transportRoutes from './routes/transportRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { protect, admin } from './middleware/authMiddleware.js';
import path from 'path';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bricks_auth';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err.message);
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/workers', protect, admin, workerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/suppliers', protect, admin, supplierRoutes);
app.use('/api/production', protect, admin, productionRoutes);
app.use('/api/finance', protect, admin, financeRoutes);
app.use('/api/sales', protect, admin, saleRoutes);
app.use('/api/transport', transportRoutes);
app.use('/api/dashboard', protect, admin, dashboardRoutes);


// Base route for testing
app.get('/', (req, res) => {
  res.send('API is running...');
});
