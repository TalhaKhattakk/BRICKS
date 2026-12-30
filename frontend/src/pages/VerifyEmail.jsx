import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import { authInput, authButton } from '../utils/authStyles';
import { post } from '../utils/api';

// Asks for the password because the link alone doesn't prove who signed up
export default function VerifyEmail() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const done = status?.type === 'success';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { message } = await post('/auth/verify', { token, password });
      setStatus({ type: 'success', message });
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Verify your email"
      subtitle={!done && <>Link expired? <Link to="/signup" className="font-medium text-terracotta-600 hover:text-terracotta-700">Sign up again</Link></>}
      status={status}
    >
      {done ? <Link to="/login" className={authButton}>Go to sign in</Link> : (
        <form className="space-y-6" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-gray-700">
            Password you chose at sign up
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
          </label>
          <button type="submit" disabled={loading} className={authButton}>{loading ? 'Verifying...' : 'Verify email'}</button>
        </form>
      )}
    </AuthCard>
  );
}
