import { Router } from 'express';
import { ministryDashboardController } from '../../controllers/ministry/dashboard.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/', authMiddleware, ministryDashboardController.getStats);

export const ministryDashboardRoutes = router;
