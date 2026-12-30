import { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Package, DollarSign, Users, Boxes, UserPlus, ShoppingCart, Receipt, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../utils/api';
import { formatCurrency, formatNumber, formatShort } from '../../utils/format';
import Loading from '../../components/Loading';

const RANGES = [
  { days: 7, label: 'Last 7 days' },
  { days: 30, label: 'Last 30 days' },
  { days: 90, label: 'Last 90 days' },
];
const CHART_TOOLTIP = { borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' };

const dayLabel = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const monthLabel = (month) => new Date(`${month}-01`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });

function Change({ value }) {
  if (value === null) return null; // nothing to compare with yet
  return (
    <span title="Compared with the 30 days before" className={`px-2 py-1 rounded text-xs font-bold ${value >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
      {value > 0 && '+'}{value}%
    </span>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [days, setDays] = useState(30);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    Promise.all([apiFetch(`/dashboard/stats?days=${days}`), apiFetch('/sales')])
      .then(([statsData, salesData]) => {
        if (!current) return;
        setStats(statsData);
        setRecentOrders(salesData.slice(0, 5));
      })
      .catch((failure) => current && setError(failure.message));
    return () => { current = false; };
  }, [days]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Dispatched': case 'Delivered': return 'bg-green-100 text-green-700';
      case 'Pending': return 'bg-yellow-100 text-yellow-700';
      case 'In Production': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (error) return <p role="alert" className="text-center text-red-600 py-20">{error}</p>;
  if (!stats) return <Loading text="Loading dashboard..." />;

  const { stock } = stats;
  const isLow = stock.available < stock.lowLevel;
  const stockShare = Math.min(100, Math.max(0, (stock.available / Math.max(stock.lowLevel * 3, 1)) * 100));
  const producedInRange = stats.production.reduce((sum, day) => sum + day.bricks, 0);

  return (
    <div className="space-y-6">
      
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 mb-8">
        <Link to="/admin/workers?new=1" className="flex items-center gap-2 bg-white border border-gray-200 hover:border-terracotta-500 hover:text-terracotta-600 px-5 py-2.5 rounded-xl text-sm font-semibold text-brown-900 transition-colors shadow-sm">
          <div className="bg-orange-100 text-terracotta-600 p-1.5 rounded-lg"><UserPlus className="w-4 h-4" /></div>
          Add Worker
        </Link>
        <Link to="/admin/sales?new=1" className="flex items-center gap-2 bg-white border border-gray-200 hover:border-terracotta-500 hover:text-terracotta-600 px-5 py-2.5 rounded-xl text-sm font-semibold text-brown-900 transition-colors shadow-sm">
          <div className="bg-orange-100 text-terracotta-600 p-1.5 rounded-lg"><ShoppingCart className="w-4 h-4" /></div>
          New Sale
        </Link>
        <Link to="/admin/finance?new=1" className="flex items-center gap-2 bg-white border border-gray-200 hover:border-terracotta-500 hover:text-terracotta-600 px-5 py-2.5 rounded-xl text-sm font-semibold text-brown-900 transition-colors shadow-sm">
          <div className="bg-orange-100 text-terracotta-600 p-1.5 rounded-lg"><Receipt className="w-4 h-4" /></div>
          Record Expense
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-orange-50 p-3 rounded-xl">
              <Package className="w-6 h-6 text-terracotta-600" />
            </div>
            <Change value={stats.bricksProducedChange} />
          </div>
          <p className="text-gray-500 text-sm font-medium mb-1">Bricks Produced (30 days)</p>
          <h3 className="text-2xl font-bold text-brown-900">{formatNumber(stats.bricksProduced)}</h3>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <Change value={stats.revenueChange} />
          </div>
          <p className="text-gray-500 text-sm font-medium mb-1">Revenue (30 days)</p>
          <h3 className="text-2xl font-bold text-brown-900 whitespace-nowrap">{formatCurrency(stats.revenue)}</h3>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-purple-50 p-3 rounded-xl">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-gray-400 text-xs font-bold">of {stats.totalWorkers}</span>
          </div>
          <p className="text-gray-500 text-sm font-medium mb-1">Active Workers</p>
          <h3 className="text-2xl font-bold text-brown-900">{stats.activeWorkers}</h3>
        </div>

        {/* Card 4 - finished stock */}
        <div className={`bg-white p-6 rounded-2xl border shadow-sm ${isLow ? 'border-red-200' : 'border-gray-100'}`}>
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl ${isLow ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
              <Boxes className="w-6 h-6" />
            </div>
            <span className={`text-xs font-bold tracking-wider ${isLow ? 'text-red-600' : 'text-green-700'}`}>{isLow ? 'LOW STOCK' : 'IN STOCK'}</span>
          </div>
          <p className="text-gray-500 text-sm font-medium mb-1">Finished Bricks</p>
          <h3 className={`text-2xl font-bold mb-2 ${isLow ? 'text-red-600' : 'text-brown-900'}`}>{formatNumber(stock.available)}</h3>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1 overflow-hidden">
            <div className={`h-1.5 rounded-full ${isLow ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${stockShare}%` }}></div>
          </div>
          <p className="text-xs text-gray-500">Alert below {formatNumber(stock.lowLevel)}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Production Line Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div>
              <h3 className="text-lg font-bold text-brown-900">Production</h3>
              <p className="text-sm text-gray-400">{formatNumber(producedInRange)} bricks fired</p>
            </div>
            <select aria-label="Production period" value={days} onChange={(e) => setDays(Number(e.target.value))} className="bg-gray-50 border border-gray-100 text-gray-600 text-sm rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-terracotta-500">
              {RANGES.map((range) => <option key={range.days} value={range.days}>{range.label}</option>)}
            </select>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.production} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e25822" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#e25822" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tickFormatter={dayLabel} minTickGap={24} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis width={44} tickFormatter={formatShort} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip 
                  labelFormatter={dayLabel}
                  formatter={(value) => [formatNumber(value), 'Bricks fired']}
                  contentStyle={CHART_TOOLTIP}
                  labelStyle={{ fontWeight: 'bold', color: '#231c18' }}
                />
                <Area type="monotone" dataKey="bricks" stroke="#e25822" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div>
              <h3 className="text-lg font-bold text-brown-900">Revenue vs Expenses</h3>
              <p className="text-sm text-gray-400">Last six months, in rupees</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold text-gray-500 tracking-wider">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-terracotta-600"></span> REVENUE</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-gray-400"></span> EXPENSES</div>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthly} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barSize={12} barGap={4}>
                <XAxis dataKey="month" tickFormatter={monthLabel} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis width={44} tickFormatter={formatShort} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  labelFormatter={monthLabel}
                  formatter={(value, name) => [formatCurrency(value), name]}
                  contentStyle={CHART_TOOLTIP}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#c14618" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#9ca3af" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
          <h3 className="text-lg font-bold text-brown-900">Recent Sales</h3>
          <Link to="/admin/sales" className="text-sm font-semibold text-terracotta-600 hover:text-terracotta-700">View all sales</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/50 text-gray-500 font-semibold tracking-wide text-xs">
              <tr>
                <th className="px-6 py-4">ORDER ID</th>
                <th className="px-6 py-4">CUSTOMER</th>
                <th className="px-6 py-4">QUANTITY</th>
                <th className="px-6 py-4">AMOUNT</th>
                <th className="px-6 py-4">STATUS</th>
                <th className="px-6 py-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-4 text-center text-gray-500">No sales yet.</td></tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brown-900">{order.orderId}</td>
                    <td className="px-6 py-4 text-gray-600">{order.customer}</td>
                    <td className="px-6 py-4 text-gray-600">{formatNumber(order.qty)} Bricks</td>
                    <td className="px-6 py-4 font-semibold text-brown-900">{formatCurrency(order.amount)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${getStatusColor(order.status)}`}>
                        {order.status === 'Dispatched' && <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block mr-1.5"></span>}
                        {order.status === 'Pending' && <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 inline-block mr-1.5"></span>}
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end">
                      <Link to="/admin/sales" aria-label={`Open ${order.orderId}`} className="text-gray-400 hover:text-terracotta-600 bg-gray-50 p-2 rounded-lg hover:bg-terracotta-50 transition-colors inline-block">
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
