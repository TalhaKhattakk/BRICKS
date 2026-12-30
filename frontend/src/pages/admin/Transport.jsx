import { useState, useEffect } from 'react';
import { Truck, Edit, Trash2, X, Plus, User, Info } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import usePagination from '../../hooks/usePagination';
import useNewEntry from '../../hooks/useNewEntry';
import Pagination from '../../components/Pagination';

export default function AdminTransport() {
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    truckId: '',
    driverName: '',
    status: 'Available',
    assignedOrder: 'None',
    deliveryStatus: 'Idle'
  });

  const fetchTransports = async () => {
    try {
      const data = await apiFetch('/transport');
      setTransports(data);
    } catch (error) {
      console.error('Failed to fetch transports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransports();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiFetch(`/transport/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
      } else {
        await apiFetch('/transport', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({
        truckId: '', driverName: '', status: 'Available', assignedOrder: 'None', deliveryStatus: 'Idle'
      });
      fetchTransports();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEditClick = (transport, e) => {
    e.stopPropagation();
    setFormData({
      truckId: transport.truckId,
      driverName: transport.driverName,
      status: transport.status,
      assignedOrder: transport.assignedOrder,
      deliveryStatus: transport.deliveryStatus
    });
    setEditingId(transport._id);
    setShowModal(true);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this transport record?')) return;
    
    try {
      await apiFetch(`/transport/${id}`, { method: 'DELETE' });
      fetchTransports();
    } catch (error) {
      alert(error.message);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'On Delivery': return 'bg-blue-100 text-blue-700';
      case 'Available': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const paging = usePagination(transports);

  const openNew = () => {
    setEditingId(null);
    setFormData({ truckId: '', driverName: '', status: 'Available', assignedOrder: 'None', deliveryStatus: 'Idle' });
    setShowModal(true);
  };
  useNewEntry(openNew);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      <div className="flex flex-wrap gap-4 justify-between items-center border-b border-gray-100 pb-6">
        <div>
           <h2 className="text-2xl font-bold text-brown-900 mb-1">Transport Management</h2>
           <p className="text-gray-500 text-sm">Monitor fleet status, drivers, and active deliveries.</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 bg-terracotta-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-terracotta-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Add Vehicle
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/50 text-gray-400 font-bold tracking-wider text-[11px] uppercase border-b border-gray-50">
              <tr>
                <th className="px-6 py-4">Truck ID</th>
                <th className="px-6 py-4">Driver Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Assigned Order</th>
                <th className="px-6 py-4">Delivery Progress</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="6" className="px-6 py-4 text-center text-gray-500">Loading fleet data...</td></tr>
              ) : transports.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-4 text-center text-gray-500">No vehicles registered.</td></tr>
              ) : (
                paging.visible.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50/50 transition-colors cursor-pointer">
                    <td className="px-6 py-5 font-bold text-terracotta-600 flex items-center gap-3">
                      <Truck className="w-4 h-4" />
                      {item.truckId}
                    </td>
                    <td className="px-6 py-5 font-bold text-brown-900">
                      <div className="flex items-center gap-2">
                        <User className="w-3 h-3 text-gray-400" />
                        {item.driverName}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-block px-2.5 py-1 rounded text-[10px] font-black tracking-widest uppercase ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Info className="w-3 h-3 text-gray-400" />
                        {item.assignedOrder}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-gray-500 italic">{item.deliveryStatus}</td>
                    <td className="px-6 py-5 text-right flex justify-end gap-3">
                       <button aria-label="Edit" onClick={(e) => handleEditClick(item, e)} className="text-blue-500 hover:text-blue-700 p-1">
                          <Edit className="w-4 h-4" />
                       </button>
                       <button aria-label="Delete" onClick={(e) => handleDelete(item._id, e)} className="text-red-500 hover:text-red-700 p-1">
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination {...paging} />
      </div>

      {/* Add/Edit Transport Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-brown-900">{editingId ? 'Edit Vehicle Info' : 'Add New Vehicle'}</h3>
              <button aria-label="Close" onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Truck ID</label>
                  <input required value={formData.truckId} onChange={e => setFormData({...formData, truckId: e.target.value})} type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" placeholder="TK-001" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Driver Name</label>
                  <input required value={formData.driverName} onChange={e => setFormData({...formData, driverName: e.target.value})} type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" placeholder="John Doe" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Fleet Status</label>
                <select required value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none">
                  <option value="Available">Available / Free</option>
                  <option value="On Delivery">On Delivery</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Assigned Order / Client</label>
                <input value={formData.assignedOrder} onChange={e => setFormData({...formData, assignedOrder: e.target.value})} type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" placeholder="e.g. Order #1234 or Al-Kabir Dev" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Delivery Status Notes</label>
                <input value={formData.deliveryStatus} onChange={e => setFormData({...formData, deliveryStatus: e.target.value})} type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-1 focus:ring-terracotta-500 outline-none" placeholder="e.g. Near City Center, Loading, etc." />
              </div>
              
              <button type="submit" className="w-full bg-terracotta-600 text-white font-bold py-3 rounded-lg hover:bg-terracotta-700 transition-colors mt-6 shadow-lg shadow-terracotta-600/20">
                {editingId ? 'Update Record' : 'Save Vehicle'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
