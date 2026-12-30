import { useEffect, useState } from 'react';
import { User, Shield, Factory } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiFetch, put } from '../../utils/api';
import PasswordForm from '../../components/PasswordForm';

const tabs = [
  { id: 'plant', label: 'Plant', icon: Factory },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
];

const labelStyle = 'block text-xs font-bold text-gray-500 uppercase tracking-widest';
const inputStyle = 'mt-2 w-full bg-gray-50 border border-gray-200 text-brown-900 font-semibold text-sm normal-case tracking-normal rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all disabled:text-gray-400';

// A small form that loads, saves and reports back on its own
function SettingsForm({ initial, fields, onSave }) {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      setStatus({ ok: true, message: 'Changes saved.' });
    } catch (error) {
      setStatus({ ok: false, message: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      {fields.map(({ name, label, hint, ...input }) => (
        <label key={name} className={labelStyle}>
          {label}
          <input {...input} value={form[name] ?? ''} onChange={(e) => { setForm({ ...form, [name]: e.target.value }); setStatus(null); }} className={inputStyle} />
          {hint && <span className="mt-1 block text-xs font-normal normal-case tracking-normal text-gray-500">{hint}</span>}
        </label>
      ))}
      {status && <p role="status" className={`text-sm ${status.ok ? 'text-green-700' : 'text-red-600'}`}>{status.message}</p>}
      <button disabled={saving} type="submit" className="bg-terracotta-600 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-terracotta-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save changes'}</button>
    </form>
  );
}

const plantFields = [
  { name: 'plantName', label: 'Plant name', type: 'text', required: true },
  { name: 'monthlyCapacity', label: 'Capacity (bricks per month)', type: 'number', min: 1, required: true, hint: 'Shown against actual output on the Production page.' },
  { name: 'lowStockLevel', label: 'Low stock alert (bricks)', type: 'number', min: 0, required: true, hint: 'The dashboard warns you when finished bricks fall below this.' },
];
const profileFields = [
  { name: 'name', label: 'Full name', type: 'text', required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', placeholder: '+92 300 0000000' },
  { name: 'email', label: 'Email address', type: 'email', disabled: true, hint: 'Your email is your login and cannot be changed here.' },
];

export default function AdminSettings() {
  const { user, updateUserInfo } = useAuth();
  const [activeTab, setActiveTab] = useState('plant');
  const [plant, setPlant] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/settings').then(setPlant).catch((failure) => setError(failure.message));
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="border-b border-gray-100 pb-6">
        <h2 className="text-2xl font-bold text-brown-900 mb-1">Settings</h2>
        <p className="text-gray-500 text-sm">Manage plant preferences and your admin profile.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <nav className="w-full md:w-56 shrink-0 flex md:flex-col gap-1 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold border transition-all ${activeTab === id ? 'bg-white text-terracotta-600 shadow-sm border-gray-100' : 'text-gray-500 hover:text-brown-900 border-transparent hover:bg-white/50'}`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </nav>

        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
          {activeTab === 'plant' && error && <p role="alert" className="text-red-600">{error}</p>}
          {activeTab === 'plant' && !error && !plant && <p className="text-gray-500">Loading settings...</p>}
          {activeTab === 'plant' && plant && (
            <SettingsForm key="plant" initial={plant} fields={plantFields} onSave={async (form) => setPlant(await put('/settings', form))} />
          )}
          {activeTab === 'profile' && (
            <SettingsForm key="profile" initial={user} fields={profileFields} onSave={async ({ name, phone = '' }) => updateUserInfo((await put('/auth/profile', { name, phone })).user)} />
          )}
          {activeTab === 'security' && <PasswordForm />}
        </div>
      </div>
    </div>
  );
}
