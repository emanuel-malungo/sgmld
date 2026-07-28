import { Router } from 'express';
import { municipalityDashboardController } from '../../controllers/municipality/dashboard.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/stats', municipalityDashboardController.getDashboardStats);

export const municipalityDashboardRoutes = router;
