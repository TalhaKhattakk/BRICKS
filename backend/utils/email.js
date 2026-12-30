import nodemailer from 'nodemailer';
import env from '../config/env.js';

const configured = Boolean(env.emailUser && env.emailPass);
const transporter = configured && nodemailer.createTransport({
  service: 'gmail',
  auth: { user: env.emailUser, pass: env.emailPass },
});

// Links contain only our own address and a hex token, so they are safe to place in HTML.
const sendLink = async ({ to, subject, intro, action, url, note }) => {
  if (!configured) {
    if (env.isProduction) console.error(`Email is not configured, so "${subject}" was not sent.`);
    else console.log(`[email not configured] ${subject} for ${to}: ${url}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: `"BRICKS" <${env.emailUser}>`,
      to,
      subject,
      text: `${intro}\n\n${url}\n\n${note}`,
      html: `<h1>${subject}</h1><p>${intro}</p><p><a href="${url}">${action}</a></p><p>Or copy this link into your browser:<br>${url}</p><p>${note}</p>`,
    });
  } catch (error) {
    console.error(`Could not send "${subject}":`, error.message);
  }
};

export const sendVerificationEmail = (to, token) => sendLink({
  to,
  subject: 'Verify your email address',
  intro: 'Thank you for signing up. Please confirm your email address to activate your account.',
  action: 'Verify email',
  url: `${env.clientUrl}/verify/${token}`,
  note: 'This link expires in 24 hours. If you did not sign up, you can ignore this email.',
});

export const sendPasswordResetEmail = (to, token) => sendLink({
  to,
  subject: 'Reset your password',
  intro: 'We received a request to reset your password.',
  action: 'Choose a new password',
  url: `${env.clientUrl}/reset-password/${token}`,
  note: 'This link expires in 1 hour. If you did not ask for this, you can ignore this email.',
});
