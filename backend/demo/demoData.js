import products from '../data/products.js';
import { DEMO_CUSTOMER_ID } from './demoUsers.js';
import { daysAgo } from '../utils/dates.js';

// Sample data for one visitor. Everything is fictional, dated relative to today so the
// charts are never empty, and consistent: delivered sales appear in the ledger,
// accepted orders have a sale, and stock is what was fired minus what was shipped.

const DAY = 24 * 60 * 60 * 1000;
const at = (days) => new Date(Date.now() - days * DAY);
// Repeatable variation, so every visitor sees the same figures
const vary = (i, spread) => Math.round(Math.sin(i * 12.9898) * spread);

const CUSTOMERS = ['Al-Kabir Developers', 'Margalla Homes', 'Indus Construction Co.', 'Sunrise Builders', 'Greenfield Housing', 'Ravi Contractors', 'Northline Projects', 'Crescent Estates'];

const buildWorkers = () => [
  ['Imran Yousaf', 'Kiln Supervisor', 'Permanent', 'Active', 24, 72000],
  ['Bilal Ahmed', 'Kiln Operator', 'Permanent', 'Active', 25, 54000],
  ['Sajid Mehmood', 'Machine Operator', 'Permanent', 'Active', 23, 51000],
  ['Rashid Khan', 'Moulder', 'Contract', 'Active', 22, 42000],
  ['Nadeem Akhtar', 'Moulder', 'Contract', 'Active', 24, 45500],
  ['Farhan Ali', 'Loader', 'Daily Wage', 'Active', 20, 30000],
  ['Waqas Hussain', 'Loader', 'Daily Wage', 'Active', 21, 31500],
  ['Tariq Mahmood', 'Loader', 'Daily Wage', 'On Leave', 11, 16500],
  ['Ayesha Siddiqui', 'Quality Inspector', 'Permanent', 'Active', 24, 58000],
  ['Kamran Shah', 'Truck Driver', 'Contract', 'Active', 23, 47000],
  ['Usman Ghani', 'Truck Driver', 'Contract', 'Active', 22, 45000],
  ['Hina Malik', 'Accounts Officer', 'Permanent', 'Active', 24, 65000],
  ['Zahid Iqbal', 'Maintenance Technician', 'Contract', 'On Leave', 14, 29000],
  ['Shahid Nawaz', 'Clay Mixer', 'Daily Wage', 'Inactive', 0, 0],
].map(([name, role, type, status, days, pay], i) => ({
  workerId: `W-${String(i + 1).padStart(3, '0')}`, name, role, type, status,
  attendance: `${days}/26`, earnings: `Rs. ${pay.toLocaleString('en-US')}`, createdAt: at(200 - i),
}));

const buildSuppliers = () => [
  ['Ravi Sand Miners', 'Ravi Minerals Ltd.', 'Asif Javed', 'River Sand', 'Raw Material', 4.5, 'Active', 'Weekly', 3],
  ['Salt Range Coal', 'Salt Range Energy', 'Naveed Anjum', 'Industrial Coal', 'Raw Material', 4.2, 'Active', 'Weekly', 5],
  ['Potohar Clay Works', 'Potohar Clay Works', 'Sana Tariq', 'Clay', 'Raw Material', 4.8, 'Active', 'Daily', 1],
  ['Khyber Logistics', 'Khyber Logistics Pvt.', 'Adnan Gul', 'Transport Services', 'Transport', 4.0, 'Active', 'On Demand', 8],
  ['Punjab Machine Tools', 'PMT Engineering', 'Faisal Rauf', 'Other', 'Equipment', 3.6, 'Pending', 'On Demand', 40],
  ['Metro Coal Traders', 'Metro Traders', 'Junaid Aslam', 'Industrial Coal', 'Raw Material', 2.1, 'Blocked', 'Monthly', 95],
].map(([vendorName, companyName, contactPerson, primaryCategory, supplyType, qualityRating, status, deliveryFrequency, last], i) => ({
  supplierId: `S-${101 + i}`, vendorName, companyName, contactPerson, primaryCategory, supplyType, qualityRating, status, deliveryFrequency,
  email: `contact${i + 1}@supplier.example`, phone: `+92 300 00001${String(i).padStart(2, '0')}`,
  address: 'Industrial Estate, Lahore', lastDeliveryDate: daysAgo(last), notes: status === 'Blocked' ? 'Two late deliveries and high ash content.' : '', createdAt: at(210 - i),
}));

const buildTransports = () => [
  ['Kamran Shah', 'On Delivery', 'ORD-1031', 'On the motorway, arriving this evening'],
  ['Usman Ghani', 'On Delivery', 'ORD-1030', 'Unloading at site'],
  ['Javed Iqbal', 'Available', 'None', 'Idle'],
  ['Arif Butt', 'Available', 'None', 'Idle'],
  ['Saleem Raza', 'Available', 'None', 'In for service, back tomorrow'],
].map(([driverName, status, assignedOrder, deliveryStatus], i) => ({
  truckId: `TK-${String(i + 1).padStart(3, '0')}`, driverName, status, assignedOrder, deliveryStatus, createdAt: at(150 - i),
}));

const buildMessages = () => [
  ['Omar', 'Farooq', 'Bulk Order Request', 'We need 40,000 red bricks for a housing scheme. Can you deliver in three batches?', 'New', 0.2],
  ['Maria', 'Khan', 'General Inquiry', 'Do you offer samples of the clay bricks before we place an order?', 'New', 1],
  ['Hassan', 'Raza', 'Partnership', 'We are a distributor in Multan and would like to discuss stocking your range.', 'Read', 4],
  ['Sara', 'Ahmed', 'Support', 'Our last delivery was 200 bricks short. Please check order ORD-1024.', 'Replied', 9],
].map(([firstName, lastName, subject, message, status, days]) => ({
  firstName, lastName, subject, message, status, createdAt: at(days), email: `${firstName.toLowerCase()}@customer.example`,
}));

const buildProduction = () => Array.from({ length: 45 }, (_, i) => {
  const age = (44 - i) * 2;
  const shaped = 56000 + i * 440 + vary(i, 3000);
  const status = { 0: 'SHAPING', 2: 'FIRING', 4: 'QC INSPECTION', 6: 'READY' }[age] || 'COMPLETED';
  const fired = age < 2 ? 0 : shaped - 900 - Math.abs(vary(i + 7, 600));
  const rejectionRate = age < 5 ? 0 : Math.round((2.4 + vary(i + 3, 12) / 10) * 10) / 10;
  return {
    date: daysAgo(age), batchId: `B-${200 + i}`, rawMaterial: Math.round(shaped / 335), bricksShaped: shaped, bricksFired: fired,
    qcPassed: age < 5 ? 'Pending' : Math.round(fired * (1 - rejectionRate / 100)).toLocaleString('en-US'),
    rejectionRate, status, createdAt: at(age),
  };
});

const buildSales = () => Array.from({ length: 32 }, (_, i) => {
  const age = Math.round(2 * (31 - i) ** 1.3); // sales come faster as the plant grows
  const qty = (68 + i + vary(i + 2, 20)) * 1000;
  const status = { 31: 'Pending', 30: 'Dispatched', 29: 'Dispatched', 20: 'Cancelled' }[i] || 'Delivered';
  return { orderId: `ORD-${1001 + i}`, customer: CUSTOMERS[(i * 3) % CUSTOMERS.length], qty, amount: qty * (i % 4 === 0 ? 24 : 18), status, createdAt: at(age) };
});

const buildExpenses = () => Array.from({ length: 6 }, (_, month) => [
  ['Payroll', 2, 586500], ['Industrial coal', 8, 1240000], ['Clay and river sand', 13, 760000],
  ['Electricity bill', 18, 410000], ['Diesel and vehicle upkeep', 23, 290000], ['Kiln maintenance', 27, 185000],
].map(([description, day, amount], i) => ({
  age: (5 - month) * 30 + (29 - day), description, amount: i === 0 ? amount : amount + vary(month * 6 + i, amount / 14),
}))).flat().map(({ age, description, amount }, i) => ({
  transactionId: `EXP-${String(i + 1).padStart(3, '0')}`, date: daysAgo(age), description, type: 'Expense', amount: Math.round(amount), createdAt: at(age),
}));

const buildOrders = (sales) => {
  const mine = { companyName: 'Demo Customer Co.', contactPerson: 'Demo Customer', email: 'customer@bricks.example', phone: '+92 300 0000002', userId: DEMO_CUSTOMER_ID };
  const other = (name, company, n) => ({ companyName: company, contactPerson: name, email: `buyer${n}@customer.example`, phone: `+92 300 000020${n}` });
  const accepted = { orderId: 'WEB-DEMO01', customer: mine.companyName, qty: 25000, amount: 450000, status: 'In Production', createdAt: at(6) };
  const delivered = { orderId: 'WEB-DEMO02', customer: mine.companyName, qty: 10000, amount: 240000, status: 'Delivered', createdAt: at(38) };
  sales.push(accepted, delivered);

  return [
    { ...other('Omar Farooq', 'Al-Kabir Developers', 1), product: 'Red Bricks', units: 40000, location: 'Lahore', description: 'Delivery in three batches please.', status: 'Pending', age: 0.1, isRead: false },
    { ...other('Nida Hassan', 'Margalla Homes', 2), product: 'Clay Bricks', units: 60000, location: 'Islamabad', description: '', status: 'Pending', age: 0.9, isRead: false },
    { ...mine, product: 'Fire Bricks', units: 5000, location: 'Lahore', description: 'For a small furnace lining.', status: 'Quoted', totalPrice: 475000, age: 2 },
    { ...other('Ali Raza', 'Sunrise Builders', 3), product: 'Red Bricks', units: 30000, location: 'Faisalabad', description: '', status: 'Reviewed', age: 3 },
    { ...mine, product: 'Red Bricks', units: 25000, location: 'Lahore', description: 'Boundary wall project.', status: 'Processing', totalPrice: accepted.amount, saleOrderId: accepted.orderId, age: 7 },
    { ...other('Zara Sheikh', 'Greenfield Housing', 4), product: 'Fire Bricks', units: 8000, location: 'Multan', description: 'Budget is well below list price.', status: 'Rejected', age: 15 },
    { ...mine, product: 'Clay Bricks', units: 10000, location: 'Lahore', description: '', status: 'Delivered', totalPrice: delivered.amount, saleOrderId: delivered.orderId, age: 40 },
  ].map(({ age, ...order }) => ({ isRead: true, ...order, quantity: order.units.toLocaleString('en-US'), createdAt: at(age) }));
};

export const buildDemoData = () => {
  const sales = buildSales();
  const orders = buildOrders(sales);
  const income = sales.filter((sale) => sale.status === 'Delivered').map((sale) => ({
    transactionId: `SALE-${sale.orderId}`, date: sale.createdAt.toISOString().slice(0, 10),
    description: `Payment for ${sale.orderId} from ${sale.customer}`, type: 'Income', amount: sale.amount, createdAt: sale.createdAt,
  }));

  return {
    Worker: buildWorkers(),
    Supplier: buildSuppliers(),
    Transport: buildTransports(),
    ContactMessage: buildMessages(),
    Product: products.map((row) => ({ ...row })),
    Production: buildProduction(),
    Sale: sales,
    OrderQuote: orders,
    Finance: [...income, ...buildExpenses()],
    Setting: [{ key: 'plant', plantName: 'BRICKS Main Plant', monthlyCapacity: 1200000, lowStockLevel: 100000 }],
  };
};
