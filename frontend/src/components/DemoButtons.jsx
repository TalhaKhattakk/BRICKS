import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const OPTIONS = [
  { role: 'admin', title: 'Explore as Admin', hint: 'Dashboard, orders, production, finance', style: 'border-terracotta-200 bg-terracotta-600/5 hover:bg-terracotta-600/10 text-terracotta-700' },
  { role: 'customer', title: 'Explore as Customer', hint: 'Place an order and track it', style: 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700' },
];

export default function DemoButtons() {
  const { startDemo } = useAuth();
  const navigate = useNavigate();
  const [starting, setStarting] = useState('');
  const [error, setError] = useState('');

  const start = async (role) => {
    setStarting(role);
    setError('');
    try {
      await startDemo(role);
      navigate(role === 'admin' ? '/admin/dashboard' : '/profile');
    } catch (failure) {
      setError(failure.message);
      setStarting('');
    }
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-4">
        {OPTIONS.map(({ role, title, hint, style }) => (
          <button key={role} type="button" disabled={Boolean(starting)} onClick={() => start(role)}
            className={`text-center p-4 border rounded-xl transition-colors cursor-pointer disabled:opacity-60 ${style}`}>
            <span className="font-bold block mb-1">{starting === role ? 'Opening demo...' : title}</span>
            <span className="text-[11px] text-gray-500 block">{hint}</span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600 text-center">{error}</p>}
      <p className="mt-3 text-xs text-gray-400 text-center">No account needed. You get a private copy with sample data.</p>
    </div>
  );
}
