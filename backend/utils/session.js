import jwt from 'jsonwebtoken';
import env from '../config/env.js';

// The __Host- prefix makes browsers refuse a copy set by a subdomain or over plain http
export const COOKIE = env.isProduction ? '__Host-bricks_session' : 'bricks_session';
const HOUR = 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true, // page scripts can't read it
  sameSite: 'lax', // other sites can't send it with write requests
  secure: env.isProduction,
  path: '/',
};

const issue = (res, payload, lifetimeMs, persistent) => {
  const token = jwt.sign(payload, env.jwtSecret, { algorithm: 'HS256', expiresIn: Math.floor(lifetimeMs / 1000) });
  res.cookie(COOKIE, token, { ...cookieOptions, ...(persistent && { maxAge: lifetimeMs }) });
};

export const startUserSession = (res, user, remember = false) =>
  issue(res, { kind: 'user', id: String(user._id), version: user.tokenVersion || 0, remember },
    remember ? 30 * 24 * HOUR : 12 * HOUR, remember);

export const startDemoSession = (res, session, role) =>
  issue(res, { kind: 'demo', id: session._id, role }, Math.max(session.expiresAt - Date.now(), 1000), true);

export const endSession = (res) => res.clearCookie(COOKIE, cookieOptions);

export const readSession = (req) => {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
};
