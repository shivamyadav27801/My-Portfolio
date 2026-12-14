import { Router } from 'express';
import {
  getAuthStatus,
  loginAdmin,
  logoutAdmin,
  setupFirstAdmin,
  updateAdminCredentials,
} from '../controllers/authController.ts';
import {
  deleteMessage,
  getAdminMessages,
  markMessageRead,
  submitContactMessage,
} from '../controllers/contactController.ts';
import {
  getPublicPortfolio,
  resetPortfolio,
  updatePortfolio,
} from '../controllers/portfolioController.ts';
import { contactRateLimiter, requireAuth } from '../middleware/auth.ts';

export const apiRouter = Router();

// Public health & portfolio routes
apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'shivam-yadav-portfolio-backend',
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get('/portfolio', getPublicPortfolio);
apiRouter.post('/contact', contactRateLimiter, submitContactMessage);

// Authentication & Account Security routes
apiRouter.get('/auth/status', getAuthStatus);
apiRouter.post('/auth/setup', setupFirstAdmin);
apiRouter.post('/auth/login', loginAdmin);
apiRouter.put('/auth/credentials', requireAuth(['super_admin']), updateAdminCredentials);
apiRouter.post('/auth/logout', requireAuth(['super_admin']), logoutAdmin);

// Protected Admin routes
apiRouter.put('/admin/portfolio', requireAuth(['super_admin']), updatePortfolio);
apiRouter.post('/admin/reset', requireAuth(['super_admin']), resetPortfolio);
apiRouter.get('/admin/messages', requireAuth(['super_admin']), getAdminMessages);
apiRouter.patch('/admin/messages/:id', requireAuth(['super_admin']), markMessageRead);
apiRouter.delete('/admin/messages/:id', requireAuth(['super_admin']), deleteMessage);
