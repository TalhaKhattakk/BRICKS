import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import { authInput, authButton } from '../utils/authStyles';
import { post } from '../utils/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      setStatus({ type: 'success', message: (await post('/auth/forgot-password', { email })).message });
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Reset your password"
      subtitle={<Link to="/login" className="font-medium text-terracotta-600 hover:text-terracotta-700">Back to sign in</Link>}
      status={status}
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-gray-700">
          Email address
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} />
        </label>
        <button type="submit" disabled={loading} className={authButton}>{loading ? 'Sending...' : 'Send reset link'}</button>
      </form>
    </AuthCard>
  );
}
