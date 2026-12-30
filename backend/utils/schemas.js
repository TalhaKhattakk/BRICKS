import { z } from 'zod';

// Everything a client may send. Unknown fields are dropped.
const text = (label, max = 120) => z.string({ error: `${label} is required` }).trim()
  .min(1, `${label} is required`).max(max, `${label} is too long`);
const optionalText = (max = 500) => z.string().trim().max(max, 'Text is too long').optional();
const number = (label, min, max = 1e12) => z.coerce.number({ error: `${label} must be a number` })
  .min(min, `${label} must be at least ${min}`).max(max, `${label} is too large`);
const whole = (label, min, max) => number(label, min, max).int(`${label} must be a whole number`);
const oneOf = (label, values) => z.enum(values, { error: `${label} must be one of: ${values.join(', ')}` });
const day = (label) => z.string({ error: `${label} is required` }).regex(/^\d{4}-\d{2}-\d{2}$/, `${label} must be a valid date`);
const email = z.string({ error: 'Email is required' }).trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address'));
const phone = z.string({ error: 'Phone is required' }).trim().regex(/^[+()\d\s-]{6,25}$/, 'Enter a valid phone number');
const newPassword = z.string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long');

export const signupSchema = z.object({ email, password: newPassword });
export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(200),
  remember: z.boolean().optional(),
});
export const emailSchema = z.object({ email });
export const tokenSchema = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/, 'This link is invalid or has expired') });
export const verifySchema = tokenSchema.extend({ password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(200) });
export const resetSchema = tokenSchema.extend({ password: newPassword });
export const demoSchema = z.object({ role: oneOf('Role', ['admin', 'customer']) });
export const profileSchema = z.object({
  name: optionalText(80),
  phone: phone.or(z.literal('')).optional(),
  currentPassword: z.string().max(200).optional(),
  password: newPassword.optional(),
});

export const workerSchema = z.object({
  workerId: text('Worker ID', 30),
  name: text('Name'),
  role: text('Role'),
  type: oneOf('Type', ['Contract', 'Daily Wage', 'Permanent']),
  status: oneOf('Status', ['Active', 'On Leave', 'Inactive']),
  attendance: z.string().trim().regex(/^\d{1,2}\/\d{1,2}$/, 'Attendance must look like 22/26').optional(),
  earnings: optionalText(30),
});

export const productSchema = z.object({
  productId: text('Product ID', 30),
  name: text('Name'),
  tag: optionalText(30),
  price: text('Price', 40),
  iconName: optionalText(40),
  image: text('Image', 500).regex(/^(\/|https:\/\/)/, 'Image must be a site path or an https address'),
  desc: text('Description', 500),
  specs: z.record(z.string().max(40).regex(/^[^.$]+$/, 'Spec names cannot contain . or $'), z.string().max(80)).optional(),
});

export const productionSchema = z.object({
  date: day('Date'),
  batchId: text('Batch ID', 30),
  rawMaterial: number('Raw material', 0),
  bricksShaped: whole('Bricks shaped', 0),
  bricksFired: whole('Bricks fired', 0),
  qcPassed: text('QC passed', 40),
  rejectionRate: number('Rejection rate', 0, 100),
  status: oneOf('Status', ['MIXING', 'SHAPING', 'DRYING', 'FIRING', 'QC INSPECTION', 'READY', 'COMPLETED']),
});

export const financeSchema = z.object({
  transactionId: text('Transaction ID', 40),
  date: day('Date'),
  description: text('Description', 200),
  type: oneOf('Type', ['Income', 'Expense']),
  amount: number('Amount', 0.01),
});

export const saleSchema = z.object({
  orderId: text('Order ID', 30),
  customer: text('Customer'),
  qty: whole('Quantity', 1),
  amount: number('Amount', 0.01),
  status: oneOf('Status', ['Pending', 'In Production', 'Dispatched', 'Delivered', 'Cancelled']),
});

export const transportSchema = z.object({
  truckId: text('Truck ID', 30),
  driverName: text('Driver name'),
  status: oneOf('Status', ['Available', 'On Delivery']),
  assignedOrder: optionalText(120),
  deliveryStatus: optionalText(200),
});

export const supplierSchema = z.object({
  vendorName: text('Vendor name'),
  supplierId: optionalText(30),
  companyName: text('Company name'),
  contactPerson: text('Contact person'),
  email,
  phone,
  address: optionalText(300),
  primaryCategory: oneOf('Category', ['River Sand', 'Industrial Coal', 'Clay', 'Transport Services', 'Other']),
  supplyType: oneOf('Supply type', ['Raw Material', 'Transport', 'Equipment', 'Other']),
  qualityRating: number('Quality rating', 1, 5).optional(),
  status: oneOf('Status', ['Active', 'Pending', 'Blocked']),
  lastDeliveryDate: day('Last delivery').or(z.literal('')).optional(),
  deliveryFrequency: oneOf('Delivery frequency', ['Daily', 'Weekly', 'Monthly', 'On Demand']).optional(),
  notes: optionalText(1000),
});

export const orderSchema = z.object({
  companyName: text('Company name'),
  contactPerson: text('Contact person'),
  email,
  phone,
  productId: text('Product', 30),
  units: whole('Quantity', 5000, 100000000),
  location: optionalText(200),
  description: optionalText(2000),
});
export const orderUpdateSchema = z.object({
  status: oneOf('Status', ['Pending', 'Reviewed', 'Quoted', 'Processing', 'Delivered', 'Rejected']).optional(),
  totalPrice: number('Price', 0).optional(),
});

export const contactSchema = z.object({
  firstName: text('First name', 60),
  lastName: text('Last name', 60),
  email,
  subject: text('Subject', 120),
  message: text('Message', 3000),
});
export const contactStatusSchema = z.object({ status: oneOf('Status', ['New', 'Read', 'Replied']) });

export const settingSchema = z.object({
  plantName: text('Plant name'),
  monthlyCapacity: whole('Monthly capacity', 1),
  lowStockLevel: whole('Low stock level', 0),
});
