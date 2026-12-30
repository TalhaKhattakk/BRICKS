import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { apiFetch, post, SESSION_ENDED } from '../utils/api';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

const SIGNED_OUT = { user: null, demoExpiresAt: null };

// The login itself lives in a cookie that scripts can't read, so the server is asked who is signed in.
export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(SIGNED_OUT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/auth/session')
      .then(setSession)
      .catch(() => {}) // public pages still work when the server is unreachable
      .finally(() => setLoading(false));

    const signOut = () => setSession(SIGNED_OUT);
    window.addEventListener(SESSION_ENDED, signOut);
    return () => window.removeEventListener(SESSION_ENDED, signOut);
  }, []);

  const login = useCallback(async (email, password, remember) => {
    const { user } = await post('/auth/login', { email, password, remember });
    setSession({ user, demoExpiresAt: null });
    return user;
  }, []);

  const startDemo = useCallback(async (role) => {
    const demo = await post('/auth/demo', { role });
    setSession(demo);
    return demo.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await post('/auth/logout');
      setSession(SIGNED_OUT);
    } catch (error) {
      alert(error.message);
    }
  }, []);

  const updateUserInfo = useCallback((user) => setSession((current) => ({ ...current, user })), []);

  return (
    <AuthContext.Provider value={{ ...session, loading, login, startDemo, logout, updateUserInfo }}>
      {children}
    </AuthContext.Provider>
  );
};
