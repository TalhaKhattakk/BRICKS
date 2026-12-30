import express from 'express';
import {
  signup, login, logout, verifyEmail, forgotPassword, resetPassword, getSession, updateProfile,
} from '../controllers/authController.js';
import { startDemo, resetDemo } from '../controllers/demoController.js';
import { protect } from '../middleware/authMiddleware.js';

const authRoutes = (limits) => {
  const router = express.Router();

  router.get('/session', getSession);
  router.post('/signup', limits.email, signup);
  router.post('/verify', limits.token, verifyEmail);
  router.post('/login', limits.login, login);
  router.post('/logout', logout);
  router.post('/forgot-password', limits.email, forgotPassword);
  router.post('/reset-password', limits.token, resetPassword);
  router.put('/profile', protect, limits.token, updateProfile);

  router.post('/demo', limits.demo, limits.newDemo, startDemo);
  router.post('/demo/reset', limits.demo, resetDemo);
  return router;
};

export default authRoutes;
