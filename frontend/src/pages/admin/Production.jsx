import { useState, useEffect } from 'react';
import { AreaChart, Area, YAxis, ResponsiveContainer } from 'recharts';
import { PlusCircle, Edit, Trash2, X } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import usePagination from '../../hooks/usePagination';
import useNewEntry from '../../hooks/useNewEntry';
import Pagination from '../../components/Pagination';
import BatchTracker from '../../components/BatchTracker';
import { formatNumber, isoDaysAgo } from '../../utils/format';

const STATUSES = ['MIXING', 'SHAPING', 'DRYING', 'FIRING', 'QC INSPECTION', 'READY', 'COMPLETED'];
const PERIODS = [{ days: 7, label: 'Last 7 days' }, { days: 30, label: 'Last 30 days' }, { days: 0, label: 'All dates' }];

export default function AdminProduction() {
  const [productions, setProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    batchId: '',
    rawMaterial: 0,
    bricksShaped: 0,
    bricksFired: 0,
    qcPassed: 'Pending',
    rejectionRate: 0,
    status: 'MIXING'
  });

  const fetchProductions = async () => {
    try {
      const data = await apiFetch('/production');
      setProductions(data);
    } catch (error) {
      console.error('Failed to fetch productions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiFetch(`/production/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
      } else {
        await apiFetch('/production', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        batchId: '',
        rawMaterial: 0,
        bricksShaped: 0,
        bricksFired: 0,
        qcPassed: 'Pending',
        rejectionRate: 0,
        status: 'MIXING'
      });
      fetchProductions();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEditClick = (prod, e) => {
    e.stopPropagation();
    setFormData({
      date: prod.date,
      batchId: prod.batchId,
      rawMaterial: prod.rawMaterial,
      bricksShaped: prod.bricksShaped,
      bricksFired: prod.bricksFired,
      qcPassed: prod.qcPassed,
      rejectionRate: prod.rejectionRate,
      status: prod.status
    });
    setEditingId(prod._id);
    setShowModal(true);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    
    try {
      await apiFetch(`/production/${id}`, { method: 'DELETE' });
      fetchProductions();
    } catch (error) {
      alert(error.message);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'COMPLETED': case 'READY': return 'bg-green-100 text-green-700';
      case 'FIRING': case 'MIXING': case 'SHAPING': case 'DRYING': case 'QC INSPECTION': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const openNew = () => {
    setEditingId(null);
    setFormData({
    date: new Date().toISOString().split('T')[0],
    batchId: '', rawMaterial: 0, bricksShaped: 0, bricksFired: 0,
    qcPassed: 'Pending', rejectionRate: 0, status: 'MIXING'
    });
    setShowModal(true);
  };
  useNewEntry(openNew);

  const [period, setPeriod] = useState(30);
  const [status, setStatus] = useState('');
  const [capacity, setCapacity] = useState(null);
  useEffect(() => {
    apiFetch('/settings').then((settings) => setCapacity(settings.monthlyCapacity)).catch(() => {});
  }, []);

  const filtered = productions
    .filter((p) => (!period || p.date >= isoDaysAgo(period - 1)) && (!status || p.status === status))
    .sort((a, b) => b.date.localeCompare(a.date));
  const paging = usePagination(filtered);

  // Bricks fired per ton of raw material over the last ten fired batches
  const efficiency = productions
    .filter((p) => p.bricksFired > 0 && p.rawMaterial > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10)
    .map((p) => ({ value: Math.round(p.bricksFired / p.rawMaterial) }));
  const averageEfficiency = efficiency.length ? Math.round(efficiency.reduce((sum, e) => sum + e.value, 0) / efficiency.length) : 0;
  const firedThisMonth = productions.filter((p) => p.date >= isoDaysAgo(29)).reduce((sum, p) => sum + p.bricksFired, 0);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap gap-4 justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-brown-900 mb-1">Daily Production Log</h2>
          <p className="text-gray-500 text-sm">Monitor unit efficiency and output quality across all active batches.</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 bg-terracotta-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-terracotta-700 transition-colors shadow-sm shadow-terracotta-600/20">
          <PlusCircle className="w-4 h-4" /> Log New Production
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        <BatchTracker productions={productions} />

        {/* Efficiency Rate */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-2">Efficiency Rate</h3>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <h2 className="text-3xl font-black text-brown-900">{averageEfficiency}</h2>
            <span className="text-gray-500 font-medium text-sm">bricks/ton</span>
          </div>
          <div className="h-16 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={efficiency} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                <defs>
                   <linearGradient id="colorEff" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#e25822" stopOpacity={0.2}/>
                     <stop offset="95%" stopColor="#e25822" stopOpacity={0}/>
                   </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#e25822" strokeWidth={2} fill="url(#colorEff)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {capacity && <p className="mt-3 text-xs text-gray-500">{Math.round((firedThisMonth / capacity) * 100)}% of monthly capacity used</p>}
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        
        {/* Filters */}
        <div className="p-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4 bg-gray-50/50">
          <div className="flex flex-wrap gap-4 items-center">
            <select aria-label="Period" value={period} onChange={(e) => setPeriod(Number(e.target.value))} className="bg-white border border-gray-200 text-gray-600 text-sm font-medium rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-terracotta-500 shadow-sm">
              {PERIODS.map((p) => <option key={p.days} value={p.days}>{p.label}</option>)}
            </select>
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="bg-white border border-gray-200 text-gray-600 text-sm font-medium rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-terracotta-500 shadow-sm">
              <option value="">All statuses</option>
              {STATUSES.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>
          <button type="button" onClick={() => { setPeriod(30); setStatus(''); }} className="px-5 py-2 text-sm font-bold text-gray-500 hover:text-brown-900 transition-colors">Clear filters</button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-bold tracking-wider text-[11px] uppercase">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Batch ID</th>
                <th className="px-6 py-4 text-center">Raw Material (Tons)</th>
                <th className="px-6 py-4 text-center">Bricks Shaped</th>
                <th className="px-6 py-4 text-center">Bricks Fired</th>
                <th className="px-6 py-4 text-center">QC Passed</th>
                <th className="px-6 py-4 text-center">Rejection Rate</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 font-medium">
              {loading ? (
                <tr><td colSpan="9" className="px-6 py-4 text-center text-gray-500">Loading production records...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="9" className="px-6 py-4 text-center text-gray-500">No production records found.</td></tr>
              ) : (
                paging.visible.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4 text-brown-900">{log.date}</td>
                    <td className="px-6 py-4 font-bold text-terracotta-600">{log.batchId}</td>
                    <td className="px-6 py-4 text-center text-gray-600">{log.rawMaterial}</td>
                    <td className="px-6 py-4 text-center text-gray-600">{formatNumber(log.bricksShaped)}</td>
                    <td className="px-6 py-4 text-center text-gray-600">{formatNumber(log.bricksFired)}</td>
                    <td className={`px-6 py-4 text-center ${log.qcPassed === 'Pending' ? 'text-gray-500' : 'text-green-600 font-bold'}`}>{log.qcPassed}</td>
                    <td className="px-6 py-4 text-center text-red-500">{log.rejectionRate}%</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-black tracking-widest uppercase ${getStatusColor(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex justify-end gap-3">
                         <button aria-label="Edit" onClick={(e) => handleEditClick(log, e)} className="text-blue-500 hover:text-blue-700">
                            <Edit className="w-4 h-4" />
                         </button>
                         <button aria-label="Delete" onClick={(e) => handleDelete(log._id, e)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <Pagination {...paging} />
      </div>

      {/* Add/Edit Production Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-brown-900">{editingId ? 'Edit Production' : 'Log New Production'}</h3>
              <button aria-label="Close" onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date</label>
                  <input required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} type="date" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Batch ID</label>
                  <input required value={formData.batchId} onChange={e => setFormData({...formData, batchId: e.target.value})} type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" placeholder="#B205" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Raw Material (Tons)</label>
                  <input required min="0" step="0.1" value={formData.rawMaterial} onChange={e => setFormData({...formData, rawMaterial: e.target.value})} type="number" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Bricks Shaped</label>
                  <input required min="0" value={formData.bricksShaped} onChange={e => setFormData({...formData, bricksShaped: e.target.value})} type="number" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Bricks Fired</label>
                  <input required min="0" value={formData.bricksFired} onChange={e => setFormData({...formData, bricksFired: e.target.value})} type="number" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">QC Passed</label>
                  <input required value={formData.qcPassed} onChange={e => setFormData({...formData, qcPassed: e.target.value})} type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" placeholder="125,000 or Pending" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Rejection Rate (%)</label>
                  <input required min="0" max="100" step="0.01" value={formData.rejectionRate} onChange={e => setFormData({...formData, rejectionRate: e.target.value})} type="number" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select required value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none">
                    {STATUSES.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-terracotta-600 text-white font-bold py-3 rounded-lg hover:bg-terracotta-700 transition-colors mt-6">
                {editingId ? 'Update Production' : 'Save Production'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
