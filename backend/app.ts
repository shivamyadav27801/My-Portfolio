import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { ENV } from './config/env.ts';
import { apiRouter } from './routes/apiRoutes.ts';

export function createBackendApp(): Express {
  const app = express();
  app.set('trust proxy', 1);

  // Strict origin allowlist for separated frontend (localhost:5173) / configured FRONTEND_URL
  const allowedOrigins = new Set(
    [ENV.FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000']
      .map((u) => u.trim().replace(/\/$/, ''))
      .filter(Boolean)
  );

  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin.replace(/\/$/, '') : '';
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '4mb' }));

  app.use('/api', apiRouter);

  // Clean JSON 404 for unknown /api routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    const status = message.includes('entity too large') ? 413 : 500;
    res.status(status).json({ error: status === 413 ? 'Payload too large (max 4 MB).' : 'Internal server error.' });
  });

  return app;
}
