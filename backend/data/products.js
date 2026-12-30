// The starting catalogue, used by the seed script and the demo.
const products = [
  {
    productId: 'P-001', name: 'Red Bricks', tag: 'STANDARD', price: 'Rs. 18 / unit', iconName: 'Box',
    image: '/images/red_brick.webp', desc: 'Classic durability for residential builds.',
    specs: { Dimensions: '215 x 102.5 x 65 mm', CompressiveStrength: '45 N/mm²', WaterAbsorption: '< 10%', Weight: '2.1 kg' },
  },
  {
    productId: 'P-002', name: 'Fire Bricks', tag: 'REFRACTORY', price: 'Rs. 95 / unit', iconName: 'Flame',
    image: '/images/fire_brick.webp', desc: 'Specialized for high-temperature resistance.',
    specs: { Dimensions: '230 x 114 x 76 mm', TemperatureRating: '1400°C', AluminaContent: '42%', Weight: '3.5 kg' },
  },
  {
    productId: 'P-003', name: 'Clay Bricks', tag: 'NATURAL', price: 'Rs. 24 / unit', iconName: 'Layers',
    image: '/images/clay_brick.webp', desc: 'Eco-friendly traditional terracotta finish.',
    specs: { Dimensions: '215 x 102.5 x 65 mm', CompressiveStrength: '30 N/mm²', ThermalConductivity: '0.45 W/mK', Weight: '2.0 kg' },
  },
];

export default products;
