import User from '../models/User.js';
import DemoSession from '../models/DemoSession.js';
import env from '../config/env.js';
import { readSession } from '../utils/session.js';
import { liveStore, demoStore } from '../services/store.js';
import { demoUser } from '../demo/demoUsers.js';

// Works out who is calling and which data they may touch.
// Real users get the live store; demo visitors only ever get their own sandbox.
export const identify = async (req, res, next) => {
  req.user = null;
  req.store = liveStore;

  const claims = readSession(req);
  if (claims?.kind === 'user') {
    const user = await User.findById(claims.id).select('-password');
    if (user && (user.tokenVersion || 0) === claims.version) {
      req.user = user;
      req.remember = Boolean(claims.remember);
    }
  } else if (claims?.kind === 'demo') {
    const session = env.demo.enabled && await DemoSession.findById(claims.id);
    if (session && session.expiresAt > new Date()) {
      req.demoSession = session;
      req.user = demoUser(claims.role, session);
      req.store = demoStore(session._id, session.expiresAt);
    } else {
      // Never let someone who believes they are in the demo write to real data
      req.demoExpired = true;
    }
  }
  next();
};

export const blockExpiredDemo = (req, res, next) => {
  if (req.demoExpired && req.method !== 'GET') {
    return res.status(401).json({ message: 'Your demo session has expired. Please start it again.' });
  }
  next();
};

export const protect = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Please sign in to continue' });
  next();
};

export const admin = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Not authorized as an admin' });
  next();
};
