import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Edit, Trash2, X, Clock, Mail, Phone, MapPin, User, Package } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import usePagination from '../../hooks/usePagination';
import Pagination from '../../components/Pagination';
import { formatCurrency, formatDate } from '../../utils/format';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: 'Pending',
    totalPrice: 0
  });

  const fetchOrders = async () => {
    try {
      const data = await apiFetch('/orders');
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    try {
      await apiFetch(`/orders/${selectedOrder._id}`, {
        method: 'PUT',
        body: JSON.stringify(statusUpdate)
      });
      setShowModal(false);
      fetchOrders();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this order request?')) return;
    try {
      await apiFetch(`/orders/${id}`, { method: 'DELETE' });
      fetchOrders();
    } catch (error) {
      alert(error.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-700';
      case 'Processing': return 'bg-blue-100 text-blue-700';
      case 'Pending': return 'bg-yellow-100 text-yellow-700';
      case 'Quoted': return 'bg-purple-100 text-purple-700';
      case 'Rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const paging = usePagination(orders);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      <div className="flex justify-between items-center border-b border-gray-100 pb-6">
        <div>
           <h2 className="text-2xl font-bold text-brown-900 mb-1">Customer Orders</h2>
           <p className="text-gray-500 text-sm">Review incoming requests and manage order lifecycle.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/50 text-gray-400 font-bold tracking-wider text-[11px] uppercase border-b border-gray-50">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Total Value</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="7" className="px-6 py-4 text-center text-gray-500">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan="7" className="px-6 py-4 text-center text-gray-500">No order requests found.</td></tr>
              ) : (
                paging.visible.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors cursor-pointer group">
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-brown-900 group-hover:text-terracotta-600 transition-colors">{order.contactPerson}</span>
                        <span className="text-[10px] text-gray-400 font-medium">{order.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 font-semibold text-brown-900">{order.product}</td>
                    <td className="px-6 py-5 font-bold text-gray-600">{order.quantity}</td>
                    <td className="px-6 py-5 font-black text-brown-900">{order.totalPrice ? formatCurrency(order.totalPrice) : 'Not priced'}</td>
                    <td className="px-6 py-5">
                      <span className={`inline-block px-2.5 py-1 rounded text-[10px] font-black tracking-widest uppercase ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-gray-400 text-xs font-medium">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-5 text-right flex justify-end gap-3">
                       <button 
                        aria-label="Edit"
                        onClick={() => {
                          setSelectedOrder(order);
                          setStatusUpdate({ status: order.status, totalPrice: order.totalPrice || 0 });
                          setShowModal(true);
                        }} 
                        className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                          <Edit className="w-4 h-4" />
                       </button>
                       <button aria-label="Delete" onClick={(e) => handleDelete(order._id, e)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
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

      {/* View/Update Order Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-4xl overflow-hidden relative"
          >
                <button aria-label="Close" onClick={() => setShowModal(false)} className="absolute top-6 right-6 p-2 z-10 text-gray-400 hover:text-gray-600 transition-colors">
                  <X className="w-6 h-6" />
                </button>
            <div className="flex flex-col md:flex-row md:h-[680px] max-h-[85vh] overflow-y-auto">
              
              {/* Left Panel: Details */}
              <div className="md:w-1/2 bg-gray-50/50 p-6 md:p-10 md:overflow-y-auto border-r border-gray-100">
                <div className="flex justify-between items-center mb-8 pr-10 md:pr-0">
                  <h3 className="text-2xl font-black text-brown-900 tracking-tight">Order Details</h3>
                  <span className="text-[10px] font-bold bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm text-gray-400 uppercase tracking-widest">#{selectedOrder._id.slice(-6)}</span>
                </div>

                <div className="space-y-8">
                  <section>
                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Customer Contact</h4>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-terracotta-50 rounded-xl flex items-center justify-center text-terracotta-600">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-brown-900 leading-tight">{selectedOrder.contactPerson}</p>
                          <p className="text-xs text-gray-500 font-medium">{selectedOrder.companyName}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-2 pt-2 border-t border-gray-50">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <Mail className="w-3 h-3 text-terracotta-500" />
                          {selectedOrder.email}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <Phone className="w-3 h-3 text-terracotta-500" />
                          {selectedOrder.phone}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <MapPin className="w-3 h-3 text-terracotta-500" />
                          {selectedOrder.location || 'No location provided'}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Order Requirements</h4>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-terracotta-600 font-black text-xl leading-tight">{selectedOrder.product}</p>
                          <p className="text-sm font-bold text-brown-900 mt-1">{selectedOrder.quantity} Units Requested</p>
                        </div>
                        <div className="bg-gray-50 p-2 rounded-xl">
                          <Package className="w-6 h-6 text-gray-300" />
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl italic text-xs text-gray-500 leading-relaxed border border-dashed border-gray-200">
                        "{selectedOrder.description || 'No additional details provided by customer.'}"
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              {/* Right Panel: Actions */}
              <div className="md:w-1/2 p-6 md:p-10 md:overflow-y-auto flex flex-col relative">

                <div className="mt-12 flex-1">
                  <h3 className="text-xl font-bold text-brown-900 mb-8">Update Status & Pricing</h3>
                  
                  <form onSubmit={handleUpdateOrder} className="space-y-8">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Current Lifecycle Status</label>
                      <div className="grid grid-cols-2 gap-3">
                        {['Pending', 'Reviewed', 'Quoted', 'Processing', 'Delivered', 'Rejected'].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setStatusUpdate({...statusUpdate, status})}
                            className={`px-4 py-3 rounded-xl text-[11px] font-bold border transition-all ${
                              statusUpdate.status === status 
                              ? 'bg-terracotta-600 border-terracotta-600 text-white shadow-lg shadow-terracotta-600/20' 
                              : 'bg-white border-gray-100 text-gray-500 hover:border-terracotta-200'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Total Order Value (PKR)</label>
                      <div className="relative">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-gray-400">Rs.</span>
                        <input 
                          type="number"
                          min="0"
                          aria-label="Total order value"
                          value={statusUpdate.totalPrice || ''}
                          onChange={e => setStatusUpdate({...statusUpdate, totalPrice: Number(e.target.value)})}
                          className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-terracotta-500/20 focus:bg-white outline-none transition-all font-black text-brown-900 text-xl"
                        />
                      </div>
                    </div>

                    <div className="pt-10">
                      <button type="submit" className="w-full bg-brown-900 text-white font-bold py-5 rounded-2xl hover:bg-black transition-all shadow-xl flex items-center justify-center gap-3">
                        Save Order Updates
                      </button>
                    </div>
                  </form>
                </div>

                <div className="mt-auto p-6 bg-yellow-50 rounded-2xl border border-yellow-100">
                  <div className="flex gap-3">
                    <Clock className="w-5 h-5 text-yellow-600 shrink-0" />
                    <p className="text-xs text-yellow-700 leading-relaxed font-medium">
                      The customer sees the status and price in their profile. Processing creates a sale, and Delivered records the income in Finance.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
