import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import { authInput, authButton } from '../utils/authStyles';
import DemoButtons from '../components/DemoButtons';

const homeFor = (user) => (user.role === 'admin' ? '/admin/dashboard' : '/profile');

export default function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      navigate(homeFor(await login(email, password, remember)));
    } catch (failure) {
      setError(failure.message);
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Sign in to your account"
      subtitle={<>Or <Link to="/signup" className="font-medium text-terracotta-600 hover:text-terracotta-700">create a new account</Link></>}
      status={{ type: 'error', message: error }}
    >
      <DemoButtons />

      <div className="my-8 flex items-center gap-3">
        <div className="flex-1 border-t border-gray-200" />
        <span className="text-gray-400 font-medium tracking-wide uppercase text-[10px]">Or sign in</span>
        <div className="flex-1 border-t border-gray-200" />
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-gray-700">
          Email address
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} placeholder="you@company.com" />
        </label>
        <label className="block text-sm font-medium text-gray-700">
          Password
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} placeholder="••••••••" />
        </label>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-gray-500">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-terracotta-600" />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-semibold text-terracotta-600 hover:text-terracotta-700">Forgot your password?</Link>
        </div>

        <button type="submit" disabled={loading} className={authButton}>{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </AuthCard>
  );
}
