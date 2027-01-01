import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { inBackground } from '../utils/background.js';
import HttpError from '../utils/httpError.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email.js';
import { deleteDemoSession } from '../services/demoService.js';
import { startUserSession, endSession } from '../utils/session.js';
import {
  signupSchema, loginSchema, emailSchema, verifySchema, resetSchema, profileSchema,
} from '../utils/schemas.js';

const HOUR = 60 * 60 * 1000;
const SIGNUP_REPLY = 'Almost done. If this email can be registered, we have sent it a verification link.';
const RESET_REPLY = 'If an account exists for this email, we have sent it a reset link.';

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');
const newToken = () => crypto.randomBytes(32).toString('hex');
// Compared against when the email is unknown, so both cases take the same time
const decoyHash = bcrypt.hashSync(newToken(), 10);

export const publicUser = (user) => ({
  _id: user._id,
  email: user.email,
  name: user.name,
  phone: user.phone,
  role: user.role,
  isDemo: Boolean(user.isDemo),
});

// The reply is the same whether or not the address is taken, so it can't be used to find accounts.
export const signup = async (req, res) => {
  const { email, password } = signupSchema.parse(req.body);
  const existing = await User.findOne({ email });

  if (!existing?.isVerified) {
    const token = newToken();
    const user = existing || new User({ email });
    user.set({ password, verificationToken: hash(token), verificationExpires: new Date(Date.now() + 24 * HOUR) });
    await user.save();
    inBackground(() => sendVerificationEmail(email, token));
  } else {
    await bcrypt.hash(password, 10); // the same work, so timing doesn't give it away either
  }
  res.status(201).json({ message: SIGNUP_REPLY });
};

// The link alone isn't enough. Someone else could have signed up with this address, and
// confirming it would hand them a verified account. Only whoever chose the password can finish.
export const verifyEmail = async (req, res) => {
  const { token, password } = verifySchema.parse(req.body);
  const user = await User.findOne({ verificationToken: hash(token), verificationExpires: { $gt: new Date() } });
  if (!user) throw new HttpError(400, 'This link is invalid or has expired. Sign up again to get a new one.');
  if (!(await user.matchPassword(password))) {
    throw new HttpError(400, 'That is not the password used to sign up. You can sign up again to choose a new one.');
  }

  user.set({ isVerified: true, verificationToken: undefined, verificationExpires: undefined });
  await user.save();
  res.json({ message: 'Email verified successfully. You can now log in.' });
};

export const login = async (req, res) => {
  const { email, password, remember } = loginSchema.parse(req.body);
  const user = await User.findOne({ email });
  const matches = await bcrypt.compare(password, user?.password || decoyHash);

  if (!user || !matches) throw new HttpError(401, 'Invalid email or password');
  if (!user.isVerified) throw new HttpError(403, 'Please verify your email before logging in');

  startUserSession(res, user, remember);
  res.json({ user: publicUser(user) });
};

// Ends the session on the server too, so a copied cookie stops working. For a real account
// that means every device; for the demo, the visitor's sandbox is deleted.
export const logout = async (req, res) => {
  if (req.demoSession) await deleteDemoSession(req.demoSession);
  else if (req.user) await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  endSession(res);
  res.json({ message: 'Signed out' });
};

export const forgotPassword = async (req, res) => {
  const { email } = emailSchema.parse(req.body);
  const user = await User.findOne({ email, isVerified: true });
  if (user) {
    // In the background, so the time the reply takes doesn't reveal an account
    inBackground(async () => {
      const token = newToken();
      await User.updateOne({ _id: user._id }, { resetToken: hash(token), resetExpires: new Date(Date.now() + HOUR) });
      await sendPasswordResetEmail(email, token);
    });
  }
  res.json({ message: RESET_REPLY });
};

export const resetPassword = async (req, res) => {
  const { token, password } = resetSchema.parse(req.body);
  const user = await User.findOne({ resetToken: hash(token), resetExpires: { $gt: new Date() } });
  if (!user) throw new HttpError(400, 'This link is invalid or has expired. Please request a new one.');

  user.set({ password, resetToken: undefined, resetExpires: undefined, tokenVersion: (user.tokenVersion || 0) + 1 });
  await user.save();
  res.json({ message: 'Password changed. You can now log in.' });
};

// Answers "who am I?" without an error for visitors who are not signed in.
export const getSession = (req, res) => {
  res.json({
    user: req.user ? publicUser(req.user) : null,
    demoExpiresAt: req.demoSession?.expiresAt ?? null,
  });
};

export const updateProfile = async (req, res) => {
  const { name, phone, password, currentPassword } = profileSchema.parse(req.body);
  const details = { ...(name !== undefined && { name }), ...(phone !== undefined && { phone }) };

  if (req.demoSession) {
    if (password) throw new HttpError(403, 'Password changes are switched off in the demo');
    const { role } = req.user;
    req.demoSession.set(`profiles.${role}`, { name: req.user.name, phone: req.user.phone, ...details });
    await req.demoSession.save();
    return res.json({ user: publicUser({ ...req.user, ...details }) });
  }

  const user = await User.findById(req.user._id);
  user.set(details);
  if (password) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      throw new HttpError(400, 'Your current password is incorrect');
    }
    // Reset links sent earlier stop working as well
    user.set({ password, resetToken: undefined, resetExpires: undefined, tokenVersion: (user.tokenVersion || 0) + 1 });
  }
  await user.save();
  if (password) startUserSession(res, user, req.remember); // keep this device signed in
  return res.json({ user: publicUser(user) });
};
