import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import env from './config/env.js';
import { sameSiteWrites, noStore } from './middleware/requestGuards.js';
import createRateLimits from './middleware/rateLimits.js';
import { identify, blockExpiredDemo, protect, admin } from './middleware/authMiddleware.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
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
import settingRoutes from './routes/settingRoutes.js';
import { search } from './controllers/searchController.js';

// The built website. When present, this server hosts it too, so pages and API share one address.
const WEBSITE = path.resolve(import.meta.dirname, '../frontend/dist');

const createApp = (limits = createRateLimits()) => {
  const app = express();
  app.set('trust proxy', env.trustProxy);

  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"], // the animation library sets inline styles
        imgSrc: ["'self'", 'data:', 'https:'], // product pictures may be on another site
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
    frameguard: { action: 'deny' },
  }));
  app.use(cors({ origin: env.clientUrl, credentials: true }));

  app.get('/api/health', (req, res) => {
    const ready = mongoose.connection.readyState === 1;
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'starting' });
  });

  app.use('/api', limits.api, noStore, sameSiteWrites);
  app.use(express.json({ limit: '50kb' }));
  app.use(cookieParser());
  app.use('/api', identify);

  app.use('/api/auth', authRoutes(limits));
  app.use('/api', blockExpiredDemo);

  // Partly public
  app.use('/api/products', productRoutes);
  app.use('/api/contacts', contactRoutes(limits));
  app.use('/api/orders', orderRoutes(limits));

  // Admin only
  app.use('/api/workers', protect, admin, workerRoutes);
  app.use('/api/suppliers', protect, admin, supplierRoutes);
  app.use('/api/production', protect, admin, productionRoutes);
  app.use('/api/finance', protect, admin, financeRoutes);
  app.use('/api/sales', protect, admin, saleRoutes);
  app.use('/api/transport', protect, admin, transportRoutes);
  app.use('/api/dashboard', protect, admin, dashboardRoutes);
  app.use('/api/settings', protect, admin, settingRoutes);
  app.get('/api/search', protect, admin, search);

  app.use('/api', notFound);
  if (fs.existsSync(WEBSITE)) {
    app.use(express.static(WEBSITE, {
      setHeaders: (res, file) => {
        // Built files have a content hash in their name, so they never change
        if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }));
    // Every page address is handled by the React app. Addresses with a file extension are missing files.
    app.get(/^\/[^.]*$/, (req, res) => res.sendFile(path.join(WEBSITE, 'index.html')));
  }
  app.use(notFound);
  app.use(errorHandler);
  return app;
};

export default createApp;
