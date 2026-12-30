import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { post } from '../utils/api';

export default function DemoBanner() {
  const { user, demoExpiresAt, startDemo, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  if (!user?.isDemo) return null;

  const isAdmin = user.role === 'admin';
  const until = new Date(demoExpiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const run = (action) => async () => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      alert(error.message);
    } finally {
      setBusy(false);
    }
  };

  const switchRole = run(async () => {
    const next = await startDemo(isAdmin ? 'customer' : 'admin');
    navigate(next.role === 'admin' ? '/admin/dashboard' : '/profile');
  });
  const reset = run(async () => {
    if (!window.confirm('Put all the sample data back the way it was?')) return;
    await post('/auth/demo/reset');
    window.location.reload();
  });
  const exit = run(async () => {
    await logout();
    navigate('/');
  });

  const button = 'px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 font-semibold transition-colors disabled:opacity-50';
  return (
    <div role="region" aria-label="Demo mode" className="bg-brown-900 text-white text-xs px-4 py-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 shrink-0">
      <span>
        <strong>Demo mode</strong> · You are the {user.role}. This is your own private copy, so change anything you like.
        It is deleted at {until}.
      </span>
      <span className="flex gap-2">
        <button type="button" disabled={busy} onClick={switchRole} className={button}>View as {isAdmin ? 'customer' : 'admin'}</button>
        <button type="button" disabled={busy} onClick={reset} className={button}>Reset data</button>
        <button type="button" disabled={busy} onClick={exit} className={button}>Exit demo</button>
      </span>
    </div>
  );
}
