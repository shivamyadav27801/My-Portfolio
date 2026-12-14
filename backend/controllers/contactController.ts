import crypto from 'crypto';
import type { Request, Response } from 'express';
import {
  appendContactMessage,
  readPortfolioDb,
  writePortfolioDb,
} from '../store/portfolioStore.ts';
import type { ContactMessage } from '../types/portfolio.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function submitContactMessage(req: Request, res: Response): void {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ error: 'Name must be between 2 and 100 characters.' });
    return;
  }
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (message.length < 4 || message.length > 2500) {
    res.status(400).json({ error: 'Message must be between 4 and 2500 characters.' });
    return;
  }

  const newMessage: ContactMessage = {
    id: `msg-${crypto.randomUUID()}`,
    name,
    email,
    subject: (subject || 'Portfolio Project Inquiry').slice(0, 140),
    message,
    createdAt: new Date().toISOString(),
    read: false,
  };

  appendContactMessage(newMessage);
  res.status(201).json({
    ok: true,
    id: newMessage.id,
    createdAt: newMessage.createdAt,
  });
}

export function getAdminMessages(_req: Request, res: Response): void {
  const db = readPortfolioDb();
  res.json({ messages: db.messages });
}

export function markMessageRead(req: Request, res: Response): void {
  const messageId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  const readFlag = typeof req.body?.read === 'boolean' ? req.body.read : true;

  const db = readPortfolioDb();
  const exists = db.messages.some((m) => m.id === messageId);
  if (!exists) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }

  const nextMessages = db.messages.map((m) => (m.id === messageId ? { ...m, read: readFlag } : m));
  writePortfolioDb({ ...db, messages: nextMessages });
  res.json({ messages: nextMessages });
}

export function deleteMessage(req: Request, res: Response): void {
  const messageId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  const db = readPortfolioDb();
  const nextMessages = db.messages.filter((m) => m.id !== messageId);
  if (nextMessages.length === db.messages.length) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  writePortfolioDb({ ...db, messages: nextMessages });
  res.json({ messages: nextMessages });
}
