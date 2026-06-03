import Worker from '../models/Worker.js';
import Sale from '../models/Sale.js';
import Finance from '../models/Finance.js';

export const getDashboardStats = async (req, res) => {
  try {
    const workersCount = await Worker.countDocuments({ status: 'Active' });
    
    const sales = await Sale.find();
    const totalSales = sales.reduce((sum, sale) => sum + sale.amount, 0);
    
    const finances = await Finance.find();
    const totalExpenses = finances.reduce((sum, txn) => txn.type === 'Expense' ? sum + txn.amount : sum, 0);
    const totalIncome = finances.reduce((sum, txn) => txn.type === 'Income' ? sum + txn.amount : sum, 0);

    res.json({
      activeWorkers: workersCount,
      totalSales: totalSales,
      totalExpenses: totalExpenses,
      totalIncome: totalIncome,
      netBalance: totalIncome - totalExpenses
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
