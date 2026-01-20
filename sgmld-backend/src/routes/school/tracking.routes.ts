import { Router } from 'express';
import { schoolTrackingController } from '../../controllers/school/tracking.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/school/tracking - List movements
router.get('/', schoolTrackingController.listMovements);

// GET /api/school/tracking/:id - Get movement detail
router.get('/:id', schoolTrackingController.getMovementDetail);

export const schoolTrackingRoutes = router;
