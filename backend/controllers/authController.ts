import type { Request, Response } from 'express';
import { ENV } from '../config/env.ts';
import { createSessionToken, revokeSession } from '../middleware/auth.ts';
import {
  readAdminCredential,
  saveFirstAdminCredential,
  updateAdminCredential,
  verifyPasscodeHash,
  verifyPlaintextConstantTime,
} from '../store/portfolioStore.ts';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getAuthStatus(_req: Request, res: Response): void {
  const configuredViaEnv = ENV.ADMIN_PASSCODE.length > 0;
  const storedCred = readAdminCredential();
  res.json({
    initialized: configuredViaEnv || storedCred !== null,
    configuredViaEnv,
    adminEmail: storedCred?.email || 'shivamyadav27801@gmail.com',
  });
}

export function setupFirstAdmin(req: Request, res: Response): void {
  if (ENV.ADMIN_PASSCODE.length > 0) {
    res.status(409).json({
      error: 'Admin password is already configured via environment secrets. Please sign in.',
    });
    return;
  }

  if (readAdminCredential() !== null) {
    res.status(409).json({
      error: 'Admin account has already been initialized. Please sign in.',
    });
    return;
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    res.status(400).json({ error: 'Please provide a valid admin email address.' });
    return;
  }
  if (passcode.length < 6 || passcode.length > 128) {
    res.status(400).json({ error: 'Choose an admin password between 6 and 128 characters.' });
    return;
  }

  const saved = saveFirstAdminCredential(email, passcode);
  const { token, session } = createSessionToken(saved.email, 'super_admin');
  res.status(201).json({
    token,
    session: { email: session.email, role: session.role, exp: session.exp },
  });
}

export function loginAdmin(req: Request, res: Response): void {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

  if (!email || !passcode) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const stored = readAdminCredential();
  if (stored) {
    const emailMatches = stored.email === email;
    const passcodeMatches = verifyPasscodeHash(passcode, stored.salt, stored.hash);
    if (!emailMatches || !passcodeMatches) {
      res.status(401).json({ error: 'Invalid email or admin password.' });
      return;
    }
    const { token, session } = createSessionToken(stored.email, 'super_admin');
    res.json({
      token,
      session: { email: session.email, role: session.role, exp: session.exp },
    });
    return;
  }

  const envPasscode = ENV.ADMIN_PASSCODE;
  if (envPasscode.length > 0) {
    const expectedEmail = 'shivamyadav27801@gmail.com';
    const emailMatches = expectedEmail === email;
    const passcodeMatches = verifyPlaintextConstantTime(passcode, envPasscode);
    if (!emailMatches || !passcodeMatches) {
      res.status(401).json({ error: 'Invalid email or admin password.' });
      return;
    }
    const { token, session } = createSessionToken(expectedEmail, 'super_admin');
    res.json({
      token,
      session: { email: session.email, role: session.role, exp: session.exp },
    });
    return;
  }

  res.status(412).json({
    error: 'Admin password is not set up yet. Complete first-time setup first.',
  });
}

export function updateAdminCredentials(req: Request, res: Response): void {
  if (!req.adminSession) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newEmailRaw = typeof req.body?.newEmail === 'string' ? req.body.newEmail.trim().toLowerCase() : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!currentPassword) {
    res.status(400).json({ error: 'Current password is required to update credentials.' });
    return;
  }

  const targetEmail = newEmailRaw || req.adminSession.email;
  if (!targetEmail || targetEmail.length > 160 || !EMAIL_PATTERN.test(targetEmail)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  if (newPassword.length > 0 && (newPassword.length < 6 || newPassword.length > 128)) {
    res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
    return;
  }

  const stored = readAdminCredential();
  const envPasscode = ENV.ADMIN_PASSCODE;

  let currentValid = false;
  if (stored) {
    currentValid = verifyPasscodeHash(currentPassword, stored.salt, stored.hash);
  } else if (envPasscode.length > 0) {
    currentValid = verifyPlaintextConstantTime(currentPassword, envPasscode);
  } else {
    res.status(412).json({ error: 'Admin account is not initialized.' });
    return;
  }

  if (!currentValid) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const passwordToSave = newPassword.length > 0 ? newPassword : stored ? undefined : currentPassword;
  const saved = updateAdminCredential(targetEmail, passwordToSave);
  revokeSession(req.adminSession.sid);
  const { token, session } = createSessionToken(saved.email, 'super_admin');
  res.json({
    token,
    session: { email: session.email, role: session.role, exp: session.exp },
    message:
      newPassword.length > 0
        ? 'Admin email and password updated successfully.'
        : 'Admin email updated successfully.',
  });
}

export function logoutAdmin(req: Request, res: Response): void {
  if (req.adminSession) {
    revokeSession(req.adminSession.sid);
  }
  res.json({ ok: true });
}
