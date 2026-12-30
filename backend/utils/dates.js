const DAY = 24 * 60 * 60 * 1000;

// Business dates are stored as YYYY-MM-DD text, which also sorts correctly.
export const daysAgo = (days, from = Date.now()) => new Date(from - days * DAY).toISOString().slice(0, 10);
export const today = () => daysAgo(0);

// The last `count` months as YYYY-MM, oldest first.
export const recentMonths = (count, from = new Date()) => Array.from({ length: count }, (_, i) =>
  new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() - (count - 1 - i), 1)).toISOString().slice(0, 7));
