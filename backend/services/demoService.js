import crypto from 'crypto';
import env from '../config/env.js';
import DemoSession from '../models/DemoSession.js';
import HttpError from '../utils/httpError.js';
import { demoStore } from './store.js';
import { buildDemoData } from '../demo/demoData.js';
import { DEMO_PROFILES } from '../demo/demoUsers.js';

// (Re)fills one visitor's sandbox with fresh sample data.
export const fillSandbox = async (session) => {
  const store = demoStore(session._id, session.expiresAt);
  await Promise.all(Object.values(store).map((repository) => repository.deleteMany()));
  await Promise.all(Object.entries(buildDemoData()).map(([name, rows]) => store[name].insertMany(rows)));
};

export const deleteDemoSession = async (session) => {
  await DemoSession.deleteOne({ _id: session._id }); // first, so nothing more can be added
  await Promise.all(Object.values(demoStore(session._id, session.expiresAt)).map((repository) => repository.deleteMany()));
};

export const createDemoSession = async () => {
  if (await DemoSession.countDocuments({ expiresAt: { $gt: new Date() } }) >= env.demo.maxSessions) {
    throw new HttpError(429, 'The demo is busy right now. Please try again in a few minutes.');
  }
  const session = await DemoSession.create({
    _id: crypto.randomUUID(),
    profiles: DEMO_PROFILES,
    expiresAt: new Date(Date.now() + env.demo.lifetimeMs),
  });
  await fillSandbox(session);
  return session;
};
