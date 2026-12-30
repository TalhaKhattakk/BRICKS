import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import { authInput, authButton } from '../utils/authStyles';
import { post } from '../utils/api';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      setStatus({ type: 'success', message: (await post('/auth/reset-password', { token, password })).message });
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Choose a new password" status={status}>
      {status?.type === 'success' ? (
        <Link to="/login" className={authButton}>Go to sign in</Link>
      ) : (
        <form className="space-y-6" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-gray-700">
            New password
            <input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
            <span className="mt-1 block text-xs font-normal text-gray-400">At least 8 characters</span>
          </label>
          <button type="submit" disabled={loading} className={authButton}>{loading ? 'Saving...' : 'Change password'}</button>
        </form>
      )}
    </AuthCard>
  );
}
