import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio.ts';
import type { ContactMessage, PortfolioData } from '../types/portfolio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const PORTFOLIO_DB_FILE = path.resolve(DATA_DIR, 'portfolio-db.json');
const AUTH_STORE_FILE = path.resolve(DATA_DIR, 'auth-store.json');

interface StoredAdminCredential {
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, payload: unknown): void {
  ensureDataDir();
  if (!filePath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid persistence file path.');
  }
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function isSafeAssetOrLinkUrl(value: unknown, allowMailto = false): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 3_500_000) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (allowMailto && trimmed.startsWith('mailto:')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return true;
  }
  return false;
}

export function sanitizePortfolioInput(candidate: unknown, existing: PortfolioData): PortfolioData | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const obj = candidate as Partial<PortfolioData>;
  if (!obj.profile || typeof obj.profile !== 'object') return null;
  if (!Array.isArray(obj.projects) || !Array.isArray(obj.skillGroups)) return null;

  const portraitUrl = isSafeAssetOrLinkUrl(obj.profile.portraitUrl)
    ? obj.profile.portraitUrl.trim()
    : existing.profile.portraitUrl;
  const robotMaskUrl = isSafeAssetOrLinkUrl(obj.profile.robotMaskUrl)
    ? obj.profile.robotMaskUrl.trim()
    : existing.profile.robotMaskUrl;

  const sanitizedProjects = obj.projects.slice(0, 24).map((p, idx) => ({
    ...p,
    id: typeof p.id === 'string' && p.id.trim() ? p.id.trim().slice(0, 80) : `proj-${idx + 1}`,
    indexLabel: String(idx + 1).padStart(2, '0'),
    title: String(p.title ?? '').slice(0, 120),
    subtitle: String(p.subtitle ?? '').slice(0, 160),
    description: String(p.description ?? '').slice(0, 1200),
    imageUrl: isSafeAssetOrLinkUrl(p.imageUrl)
      ? p.imageUrl.trim()
      : DEFAULT_PORTFOLIO_DATA.projects[0].imageUrl,
    liveUrl: isSafeAssetOrLinkUrl(p.liveUrl) ? p.liveUrl.trim() : 'https://shivamyadav.dev',
    githubUrl: isSafeAssetOrLinkUrl(p.githubUrl) ? p.githubUrl.trim() : 'https://github.com/shivamyadav-dev',
  }));

  const sanitizedLinks = Array.isArray(obj.contactLinks)
    ? obj.contactLinks.slice(0, 12).map((link) => ({
        ...link,
        href: isSafeAssetOrLinkUrl(link.href, true) ? link.href.trim() : 'mailto:shivamyadav27801@gmail.com',
      }))
    : existing.contactLinks;

  return {
    ...existing,
    ...obj,
    profile: {
      ...existing.profile,
      ...obj.profile,
      portraitUrl,
      robotMaskUrl,
    },
    maskConfig: {
      ...existing.maskConfig,
      ...(obj.maskConfig ?? {}),
    },
    projects: sanitizedProjects,
    skillGroups: obj.skillGroups.slice(0, 12),
    education: Array.isArray(obj.education) ? obj.education.slice(0, 12) : existing.education,
    workProcess: Array.isArray(obj.workProcess) ? obj.workProcess.slice(0, 12) : existing.workProcess,
    contactLinks: sanitizedLinks,
    messages: existing.messages, // Messages are managed exclusively via contact/admin message routes
  };
}

export function readPortfolioDb(): PortfolioData {
  try {
    if (!fs.existsSync(PORTFOLIO_DB_FILE)) {
      const seed = structuredClone(DEFAULT_PORTFOLIO_DATA);
      writeJsonAtomic(PORTFOLIO_DB_FILE, seed);
      return seed;
    }
    const raw = fs.readFileSync(PORTFOLIO_DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      ...structuredClone(DEFAULT_PORTFOLIO_DATA),
      ...parsed,
      profile: {
        ...DEFAULT_PORTFOLIO_DATA.profile,
        ...(parsed.profile ?? {}),
      },
      maskConfig: {
        ...DEFAULT_PORTFOLIO_DATA.maskConfig,
        ...(parsed.maskConfig ?? {}),
      },
      projects: Array.isArray(parsed.projects) ? parsed.projects : structuredClone(DEFAULT_PORTFOLIO_DATA.projects),
      skillGroups: Array.isArray(parsed.skillGroups) ? parsed.skillGroups : structuredClone(DEFAULT_PORTFOLIO_DATA.skillGroups),
      education: Array.isArray(parsed.education) ? parsed.education : structuredClone(DEFAULT_PORTFOLIO_DATA.education),
      workProcess: Array.isArray(parsed.workProcess) ? parsed.workProcess : structuredClone(DEFAULT_PORTFOLIO_DATA.workProcess),
      contactLinks: Array.isArray(parsed.contactLinks) ? parsed.contactLinks : structuredClone(DEFAULT_PORTFOLIO_DATA.contactLinks),
      messages: Array.isArray(parsed.messages) ? parsed.messages : structuredClone(DEFAULT_PORTFOLIO_DATA.messages),
    };
  } catch {
    return structuredClone(DEFAULT_PORTFOLIO_DATA);
  }
}

export function writePortfolioDb(next: PortfolioData): PortfolioData {
  writeJsonAtomic(PORTFOLIO_DB_FILE, next);
  return next;
}

export function resetPortfolioDb(): PortfolioData {
  const fresh = structuredClone(DEFAULT_PORTFOLIO_DATA);
  writeJsonAtomic(PORTFOLIO_DB_FILE, fresh);
  return fresh;
}

export function appendContactMessage(msg: ContactMessage): ContactMessage {
  const db = readPortfolioDb();
  const updated: PortfolioData = {
    ...db,
    messages: [msg, ...db.messages].slice(0, 200),
  };
  writePortfolioDb(updated);
  return msg;
}

export function readAdminCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(AUTH_STORE_FILE)) return null;
    const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string' && typeof parsed.email === 'string') {
      return {
        email: parsed.email,
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPasscodeHash(passcode: string, salt: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function verifyPlaintextConstantTime(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function saveFirstAdminCredential(email: string, passcode: string): StoredAdminCredential {
  const { salt, hash } = hashPasscode(passcode);
  const record: StoredAdminCredential = {
    email: email.trim().toLowerCase(),
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  writeJsonAtomic(AUTH_STORE_FILE, record);
  return record;
}

export function updateAdminCredential(
  email: string,
  newPasscode?: string
): StoredAdminCredential {
  const existing = readAdminCredential();
  const normalizedEmail = email.trim().toLowerCase();

  if (newPasscode && newPasscode.length > 0) {
    const { salt, hash } = hashPasscode(newPasscode);
    const updated: StoredAdminCredential = {
      email: normalizedEmail,
      salt,
      hash,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    writeJsonAtomic(AUTH_STORE_FILE, updated);
    return updated;
  }

  if (!existing) {
    throw new Error('Cannot update email without an existing password hash.');
  }

  const updated: StoredAdminCredential = {
    ...existing,
    email: normalizedEmail,
  };
  writeJsonAtomic(AUTH_STORE_FILE, updated);
  return updated;
}
