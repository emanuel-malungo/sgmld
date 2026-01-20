import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';

const router = Router();
const authController = new AuthController();

import { authMiddleware } from '../middlewares/auth.middleware';

// Binding methods to context if necessary, or just calling them directly
router.post('/login', (req, res) => authController.login(req, res));
router.get('/me', authMiddleware, (req, res) => authController.me(req, res));

export { router as authRoutes };
