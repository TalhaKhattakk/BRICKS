import { useEffect, useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import { apiFetch, put } from '../../utils/api';
import { formatDate } from '../../utils/format';
import usePagination from '../../hooks/usePagination';
import Pagination from '../../components/Pagination';

const STATUS_STYLE = { New: 'bg-yellow-100 text-yellow-700', Read: 'bg-gray-100 text-gray-700', Replied: 'bg-green-100 text-green-700' };

export default function AdminMessages() {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');
  const paging = usePagination(messages || [], 8);

  useEffect(() => {
    apiFetch('/contacts').then(setMessages).catch((failure) => setError(failure.message));
  }, []);

  const setStatus = async (id, status) => {
    try {
      const updated = await put(`/contacts/${id}`, { status });
      setMessages((current) => current.map((m) => (m._id === id ? updated : m)));
    } catch (failure) {
      alert(failure.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      await apiFetch(`/contacts/${id}`, { method: 'DELETE' });
      setMessages((current) => current.filter((m) => m._id !== id));
    } catch (failure) {
      alert(failure.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="border-b border-gray-100 pb-6">
        <h2 className="text-2xl font-bold text-brown-900 mb-1">Messages</h2>
        <p className="text-gray-500 text-sm">Enquiries sent from the contact page.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {error && <p role="alert" className="p-8 text-center text-red-600">{error}</p>}
        {!error && !messages && <p className="p-8 text-center text-gray-500">Loading messages...</p>}
        {messages?.length === 0 && <p className="p-8 text-center text-gray-500">No messages yet.</p>}
        <ul className="divide-y divide-gray-100">
          {paging.visible.map((message) => (
            <li key={message._id} className="p-6">
              <div className="flex flex-wrap justify-between gap-3 mb-2">
                <div>
                  <h3 className="font-bold text-brown-900 text-[15px]">{message.subject}</h3>
                  <p className="text-xs text-gray-500">{message.firstName} {message.lastName} · {message.email} · {formatDate(message.createdAt)}</p>
                </div>
                <span className={`h-fit px-2.5 py-1 rounded text-[10px] font-black tracking-widest uppercase ${STATUS_STYLE[message.status]}`}>{message.status}</span>
              </div>
              <p className="text-gray-600 text-sm whitespace-pre-wrap break-words mb-4">{message.message}</p>
              <div className="flex flex-wrap gap-4 text-xs font-bold">
                <a
                  href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                  className="flex items-center gap-1.5 text-terracotta-600 hover:text-terracotta-700"
                >
                  <Mail className="w-4 h-4" /> Reply by email
                </a>
                {['New', 'Read', 'Replied'].filter((status) => status !== message.status).map((status) => (
                  <button key={status} type="button" onClick={() => setStatus(message._id, status)} className="text-gray-500 hover:text-brown-900">Mark as {status.toLowerCase()}</button>
                ))}
                <button type="button" onClick={() => remove(message._id)} className="flex items-center gap-1.5 text-red-500 hover:text-red-700 ml-auto">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
        <Pagination {...paging} />
      </div>
    </div>
  );
}
