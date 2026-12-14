import crypto from 'crypto';

export const ENV = {
  PORT: Number(process.env.PORT || 3000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  ADMIN_PASSCODE: (process.env.ADMIN_PASSCODE || '').trim(),
  SESSION_SECRET:
    (process.env.SESSION_SECRET || '').trim() ||
    crypto.randomBytes(32).toString('hex'),
  SESSION_TTL_MS: 1000 * 60 * 60 * 8, // 8 hours
};
