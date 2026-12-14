import type { Request, Response } from 'express';
import {
  readPortfolioDb,
  resetPortfolioDb,
  sanitizePortfolioInput,
  writePortfolioDb,
} from '../store/portfolioStore.ts';
import type { PublicPortfolioData } from '../types/portfolio.ts';

function toPublicPortfolio(db: ReturnType<typeof readPortfolioDb>): PublicPortfolioData {
  const { messages, ...rest } = db;
  return {
    ...rest,
    unreadMessageCount: messages.filter((m) => !m.read).length,
  };
}

export function getPublicPortfolio(_req: Request, res: Response): void {
  const db = readPortfolioDb();
  res.json(toPublicPortfolio(db));
}

export function updatePortfolio(req: Request, res: Response): void {
  const existing = readPortfolioDb();
  const sanitized = sanitizePortfolioInput(req.body, existing);
  if (!sanitized) {
    res.status(400).json({ error: 'Invalid portfolio payload structure.' });
    return;
  }
  const saved = writePortfolioDb(sanitized);
  res.json(toPublicPortfolio(saved));
}

export function resetPortfolio(_req: Request, res: Response): void {
  const fresh = resetPortfolioDb();
  res.json({
    portfolio: toPublicPortfolio(fresh),
    messages: fresh.messages,
  });
}
