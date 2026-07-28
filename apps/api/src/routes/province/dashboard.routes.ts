import { Router } from 'express';
import * as dashboardController from '../../controllers/province/dashboard.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/', authMiddleware, dashboardController.getStats);

export default router;
