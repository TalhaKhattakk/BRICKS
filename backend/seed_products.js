import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bricks_auth';

const products = [
  {
    productId: 'P-001',
    name: 'Red Bricks',
    tag: 'STANDARD',
    price: '$0.45 / unit',
    iconName: 'Box',
    image: '/images/red_brick.png',
    desc: 'Classic durability for residential builds.',
    specs: {
      Dimensions: '215 x 102.5 x 65 mm',
      CompressiveStrength: '45 N/mm²',
      WaterAbsorption: '< 10%',
      Weight: '2.1 kg'
    }
  },
  {
    productId: 'P-002',
    name: 'Fire Bricks',
    tag: 'REFRACTORY',
    price: '$0.85 / unit',
    iconName: 'Flame',
    image: '/images/fire_brick.png',
    desc: 'Specialized for high-temperature resistance.',
    specs: {
      Dimensions: '230 x 114 x 76 mm',
      TemperatureRating: '1400°C',
      AluminaContent: '42%',
      Weight: '3.5 kg'
    }
  },
  {
    productId: 'P-003',
    name: 'Clay Bricks',
    tag: 'NATURAL',
    price: '$1.20 / unit',
    iconName: 'Layers',
    image: '/images/clay_brick.png',
    desc: 'Eco-friendly traditional terracotta finish.',
    specs: {
      Dimensions: '400 x 200 x 200 mm',
      CompressiveStrength: '7.5 N/mm²',
      ThermalConductivity: '0.45 W/mK',
      Weight: '18 kg'
    }
  }
];

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await Product.deleteMany(); // Clear existing
    await Product.insertMany(products);
    console.log('Products seeded successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
