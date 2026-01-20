import { Router } from 'express';
import { provinceTrackingController } from '../../controllers/province/tracking.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', provinceTrackingController.list);

export const provinceTrackingRoutes = router;
