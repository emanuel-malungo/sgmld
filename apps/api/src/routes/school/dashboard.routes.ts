import { Router } from 'express';
import * as dashboardController from '../../controllers/school/dashboard.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// GET /api/school/dashboard
// Protegido por autenticação (authMiddleware verificará o token)
router.get('/', authMiddleware, dashboardController.getStats);

export default router;
