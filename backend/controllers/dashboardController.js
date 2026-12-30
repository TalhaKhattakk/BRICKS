import { daysAgo, recentMonths } from '../utils/dates.js';
import { loadSettings } from './settingController.js';

const RANGES = [7, 30, 90];

const sumWhere = (condition, value) => ({ $sum: { $cond: [condition, value, 0] } });
const change = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : null);

export const getDashboardStats = async (req, res) => {
  const { store } = req;
  const days = RANGES.includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const months = recentMonths(6);
  // Current 30 days against the 30 before
  const start = daysAgo(29);
  const previousStart = daysAgo(59);
  const isCurrent = { $gte: ['$date', start] };
  const isPrevious = { $and: [{ $gte: ['$date', previousStart] }, { $lt: ['$date', start] }] };
  const income = { $eq: ['$type', 'Income'] };
  const expense = { $eq: ['$type', 'Expense'] };

  const [
    activeWorkers, totalWorkers, pendingOrders, settings,
    [production = {}], daily, [finance = {}], monthly, [shipped = {}],
  ] = await Promise.all([
    store.Worker.count({ status: 'Active' }),
    store.Worker.count(),
    store.OrderQuote.count({ status: 'Pending' }),
    loadSettings(store),
    store.Production.aggregate([{ $group: {
      _id: null,
      current: sumWhere(isCurrent, '$bricksFired'),
      previous: sumWhere(isPrevious, '$bricksFired'),
      // Only finished batches count as stock, less the share rejected in quality control
      finished: sumWhere({ $in: ['$status', ['READY', 'COMPLETED']] },
        { $multiply: ['$bricksFired', { $subtract: [1, { $divide: ['$rejectionRate', 100] }] }] }),
    } }]),
    store.Production.aggregate([
      // A batch still being shaped has fired nothing yet, so it isn't a day of zero output
      { $match: { date: { $gte: daysAgo(days - 1) }, bricksFired: { $gt: 0 } } },
      { $group: { _id: '$date', bricks: { $sum: '$bricksFired' } } },
      { $sort: { _id: 1 } },
    ]),
    store.Finance.aggregate([{ $group: {
      _id: null,
      totalIncome: sumWhere(income, '$amount'),
      totalExpenses: sumWhere(expense, '$amount'),
      revenue: sumWhere({ $and: [income, isCurrent] }, '$amount'),
      previousRevenue: sumWhere({ $and: [income, isPrevious] }, '$amount'),
    } }]),
    store.Finance.aggregate([
      { $match: { date: { $gte: `${months[0]}-01` } } },
      { $group: {
        _id: { $substrBytes: ['$date', 0, 7] },
        revenue: sumWhere(income, '$amount'),
        expenses: sumWhere(expense, '$amount'),
      } },
    ]),
    store.Sale.aggregate([
      { $match: { status: { $in: ['Dispatched', 'Delivered'] } } },
      { $group: { _id: null, bricks: { $sum: '$qty' } } },
    ]),
  ]);

  const byMonth = new Map(monthly.map((m) => [m._id, m]));
  const { totalIncome = 0, totalExpenses = 0, revenue = 0, previousRevenue = 0 } = finance;

  res.json({
    activeWorkers,
    totalWorkers,
    pendingOrders,
    bricksProduced: production.current || 0,
    bricksProducedChange: change(production.current || 0, production.previous || 0),
    revenue,
    revenueChange: change(revenue, previousRevenue),
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    stock: {
      available: Math.round((production.finished || 0) - (shipped.bricks || 0)),
      lowLevel: settings.lowStockLevel,
    },
    monthlyCapacity: settings.monthlyCapacity,
    production: daily.map((d) => ({ date: d._id, bricks: d.bricks })),
    monthly: months.map((month) => ({
      month,
      revenue: byMonth.get(month)?.revenue || 0,
      expenses: byMonth.get(month)?.expenses || 0,
    })),
  });
};
