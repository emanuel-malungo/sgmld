import { Router } from 'express';
import * as alertController from '../../controllers/province/alert.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/', authMiddleware, alertController.getAlerts);

export default router;
