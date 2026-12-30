import env from '../config/env.js';
import HttpError from '../utils/httpError.js';
import { demoSchema } from '../utils/schemas.js';
import { startDemoSession } from '../utils/session.js';
import { createDemoSession, fillSandbox } from '../services/demoService.js';
import { demoUser } from '../demo/demoUsers.js';
import { publicUser } from './authController.js';

// Starts a sandbox, or switches role inside the visitor's current one, so an order
// placed as the customer is there when they look as the admin.
export const startDemo = async (req, res) => {
  if (!env.demo.enabled) throw new HttpError(404, 'The demo is not available');
  const { role } = demoSchema.parse(req.body);
  const session = req.demoSession || await createDemoSession();

  startDemoSession(res, session, role);
  res.json({ user: publicUser(demoUser(role, session)), demoExpiresAt: session.expiresAt });
};

export const resetDemo = async (req, res) => {
  if (!req.demoSession) throw new HttpError(400, 'You are not in the demo');
  await fillSandbox(req.demoSession);
  res.json({ message: 'Demo data restored' });
};
