import env from '../config/env.js';

const READ_ONLY = ['GET', 'HEAD', 'OPTIONS'];

// Browsers say where a request came from. Refuse changes started by any other website,
// as a second layer behind the SameSite cookie.
export const sameSiteWrites = (req, res, next) => {
  const site = req.get('Sec-Fetch-Site');
  const foreign = site === 'cross-site' || site === 'same-site';
  if (!READ_ONLY.includes(req.method) && foreign && req.get('Origin') !== env.clientUrl) {
    return res.status(403).json({ message: 'Requests from other websites are not allowed' });
  }
  next();
};

// Replies can hold personal data, so no browser or proxy may keep a copy
export const noStore = (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
};
