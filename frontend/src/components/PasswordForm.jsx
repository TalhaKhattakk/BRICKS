import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { put } from '../utils/api';
import { authInput } from '../utils/authStyles';

export default function PasswordForm() {
  const { user, updateUserInfo } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', password: '' });
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  if (user.isDemo) return <p className="text-sm text-gray-500">Demo accounts have no password, so there is nothing to change here.</p>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      updateUserInfo((await put('/auth/profile', form)).user);
      setForm({ currentPassword: '', password: '' });
      setStatus({ ok: true, message: 'Password changed. Other devices have been signed out.' });
    } catch (error) {
      setStatus({ ok: false, message: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
      <label className="block text-sm font-medium text-gray-700">
        Current password
        <input required type="password" autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} className={authInput} />
      </label>
      <label className="block text-sm font-medium text-gray-700">
        New password
        <input required minLength={8} type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={authInput} />
        <span className="mt-1 block text-xs font-normal text-gray-400">At least 8 characters</span>
      </label>
      {status && <p role="status" className={`text-sm ${status.ok ? 'text-green-700' : 'text-red-600'}`}>{status.message}</p>}
      <button disabled={saving} type="submit" className="bg-terracotta-600 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-terracotta-700 disabled:opacity-50">{saving ? 'Saving...' : 'Change password'}</button>
    </form>
  );
}
