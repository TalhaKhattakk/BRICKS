import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import { authInput, authButton } from '../utils/authStyles';
import { post } from '../utils/api';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const { message } = await post('/auth/signup', { email, password });
      setStatus({ type: 'success', message });
      setEmail('');
      setPassword('');
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle={<>Already registered? <Link to="/login" className="font-medium text-terracotta-600 hover:text-terracotta-700">Sign in</Link></>}
      status={status}
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-gray-700">
          Email address
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Password
          <input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
          <span className="mt-1 block text-xs font-normal text-gray-400">At least 8 characters</span>
        </label>
        <button type="submit" disabled={loading} className={authButton}>{loading ? 'Creating account...' : 'Sign up'}</button>
      </form>
    </AuthCard>
  );
}
