export const formatNumber = (value) => Number(value || 0).toLocaleString('en-US');
export const formatCurrency = (value) => `Rs. ${formatNumber(value)}`;
export const formatDate = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Short form for chart axes: 1.2M, 350k
export const formatShort = (value) => {
  if (Math.abs(value) >= 1e6) return `${(value / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (Math.abs(value) >= 1e3) return `${Math.round(value / 1e3)}k`;
  return String(value);
};

// Business dates are YYYY-MM-DD text
export const isoDaysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);

// "Rs. 72,000" -> 72000
export const parseAmount = (text) => Number(String(text ?? '').replace(/^[^\d-]*/, '').replace(/,/g, '')) || 0;
