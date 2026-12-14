import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { ENV } from '../config/env.ts';
import type { AdminRole, AuthTokenPayload } from '../types/portfolio.ts';

const revokedSessionIds = new Set<string>();
const contactRateWindow = new Map<string, { count: number; resetAt: number }>();

declare global {
  namespace Express {
    interface Request {
      adminSession?: AuthTokenPayload;
    }
  }
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signSegment(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', ENV.SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(email: string, role: AdminRole): { token: string; session: AuthTokenPayload } {
  const session: AuthTokenPayload = {
    sid: crypto.randomBytes(16).toString('hex'),
    email,
    role,
    exp: Date.now() + ENV.SESSION_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(session));
  const signature = signSegment(encoded);
  return { token: `${encoded}.${signature}`, session };
}

export function verifySessionToken(token: string): AuthTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  const expectedSig = signSegment(encoded);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as Partial<AuthTokenPayload>;
    if (
      typeof parsed.sid !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.exp !== 'number' ||
      (parsed.role !== 'super_admin' && parsed.role !== 'editor' && parsed.role !== 'viewer')
    ) {
      return null;
    }
    if (Date.now() > parsed.exp || revokedSessionIds.has(parsed.sid)) {
      return null;
    }
    return parsed as AuthTokenPayload;
  } catch {
    return null;
  }
}

export function revokeSession(sid: string): void {
  revokedSessionIds.add(sid);
}

export function requireAuth(allowedRoles?: AdminRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
      return;
    }
    if (allowedRoles && !allowedRoles.includes(session.role)) {
      res.status(403).json({
        error: `Role "${session.role}" does not have permission for this action.`,
      });
      return;
    }
    req.adminSession = session;
    next();
  };
}

export function contactRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = contactRateWindow.get(ip);

  if (!entry || now > entry.resetAt) {
    contactRateWindow.set(ip, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }

  if (entry.count >= 8) {
    res.status(429).json({ error: 'Too many messages sent. Please wait a minute before trying again.' });
    return;
  }

  entry.count += 1;
  next();
}
