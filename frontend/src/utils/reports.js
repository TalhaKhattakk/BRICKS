import { apiFetch } from './api';
import { formatCurrency, formatNumber, parseAmount } from './format';

const date = (row) => row.createdAt.slice(0, 10);

// What each report contains. `value` feeds the CSV, `text` (if given) the PDF.
export const REPORTS = {
  sales: {
    title: 'Sales & Revenue', endpoint: '/sales', dateOf: date,
    columns: [
      { label: 'Date', value: date }, { label: 'Order ID', value: (r) => r.orderId }, { label: 'Customer', value: (r) => r.customer },
      { label: 'Quantity', value: (r) => r.qty, text: (r) => formatNumber(r.qty) },
      { label: 'Amount (PKR)', value: (r) => r.amount, text: (r) => formatNumber(r.amount) }, { label: 'Status', value: (r) => r.status },
    ],
    summary: (rows) => {
      const active = rows.filter((r) => r.status !== 'Cancelled');
      return [['Sales', formatNumber(active.length)], ['Bricks', formatNumber(active.reduce((s, r) => s + r.qty, 0))], ['Value', formatCurrency(active.reduce((s, r) => s + r.amount, 0))]];
    },
  },
  production: {
    title: 'Production & Yield', endpoint: '/production', dateOf: (r) => r.date,
    columns: [
      { label: 'Date', value: (r) => r.date }, { label: 'Batch', value: (r) => r.batchId }, { label: 'Raw material (t)', value: (r) => r.rawMaterial },
      { label: 'Shaped', value: (r) => r.bricksShaped, text: (r) => formatNumber(r.bricksShaped) }, { label: 'Fired', value: (r) => r.bricksFired, text: (r) => formatNumber(r.bricksFired) },
      { label: 'Rejected (%)', value: (r) => r.rejectionRate }, { label: 'Status', value: (r) => r.status },
    ],
    summary: (rows) => [['Batches', formatNumber(rows.length)], ['Raw material', `${formatNumber(rows.reduce((s, r) => s + r.rawMaterial, 0))} t`], ['Bricks fired', formatNumber(rows.reduce((s, r) => s + r.bricksFired, 0))]],
  },
  finance: {
    title: 'Financial Ledger', endpoint: '/finance', dateOf: (r) => r.date,
    columns: [
      { label: 'Date', value: (r) => r.date }, { label: 'Transaction ID', value: (r) => r.transactionId }, { label: 'Description', value: (r) => r.description },
      { label: 'Type', value: (r) => r.type }, { label: 'Amount (PKR)', value: (r) => r.amount, text: (r) => formatNumber(r.amount) },
    ],
    summary: (rows) => {
      const total = (type) => rows.filter((r) => r.type === type).reduce((s, r) => s + r.amount, 0);
      return [['Income', formatCurrency(total('Income'))], ['Expenses', formatCurrency(total('Expense'))], ['Balance', formatCurrency(total('Income') - total('Expense'))]];
    },
  },
  workers: {
    title: 'Labor & Payroll', endpoint: '/workers', dateOf: null, // current state, not a period
    columns: [
      { label: 'Worker ID', value: (r) => r.workerId }, { label: 'Name', value: (r) => r.name }, { label: 'Role', value: (r) => r.role }, { label: 'Type', value: (r) => r.type },
      { label: 'Status', value: (r) => r.status }, { label: 'Attendance', value: (r) => r.attendance.replace('/', ' of ') },
      { label: 'Earnings (PKR)', value: (r) => parseAmount(r.earnings), text: (r) => formatNumber(parseAmount(r.earnings)) },
    ],
    summary: (rows) => [['Workers', formatNumber(rows.length)], ['Active', formatNumber(rows.filter((r) => r.status === 'Active').length)], ['Payroll', formatCurrency(rows.reduce((s, r) => s + parseAmount(r.earnings), 0))]],
  },
};

export const loadReport = async (report, from) => {
  const rows = await apiFetch(report.endpoint);
  if (!report.dateOf) return rows;
  return rows.filter((row) => report.dateOf(row) >= from).sort((a, b) => report.dateOf(b).localeCompare(report.dateOf(a)));
};

const cell = (value) => {
  let text = String(value ?? '');
  // Spreadsheets run text starting with these characters as a formula
  if (typeof value !== 'number' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const fileName = (report, extension) => `bricks-${report.title.toLowerCase().replace(/[^a-z]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.${extension}`;

export const downloadCsv = (report, rows) => {
  const lines = [report.columns.map((c) => c.label), ...rows.map((row) => report.columns.map((c) => c.value(row)))];
  // The marker at the start makes Excel read the file as UTF-8
  const blob = new Blob([`\uFEFF${lines.map((line) => line.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName(report, 'csv');
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

export const downloadPdf = async (report, rows, period) => {
  // Large libraries, so they load only when a PDF is made
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const pdf = new jsPDF();
  pdf.setFontSize(18).text(`BRICKS - ${report.title}`, 14, 18);
  pdf.setFontSize(10).setTextColor(110).text(`${period} · Created ${new Date().toLocaleDateString('en-GB')}`, 14, 25);
  pdf.setTextColor(35).text(report.summary(rows).map(([label, value]) => `${label}: ${value}`).join('     '), 14, 33);
  autoTable(pdf, {
    startY: 38,
    head: [report.columns.map((c) => c.label)],
    body: rows.map((row) => report.columns.map((c) => String((c.text || c.value)(row)))),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [193, 70, 24] },
  });
  pdf.save(fileName(report, 'pdf'));
};
