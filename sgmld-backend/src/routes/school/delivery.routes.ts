import { Router } from 'express';
import { schoolDeliveryController } from '../../controllers/school/delivery.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/school/deliveries/pending - List pending deliveries
router.get('/pending', schoolDeliveryController.listPendingDeliveries);

// POST /api/school/deliveries/:id/confirm - Confirm delivery
router.post('/:id/confirm', schoolDeliveryController.confirmDelivery);

// GET /api/school/deliveries/history - Get delivery history
router.get('/history', schoolDeliveryController.getDeliveryHistory);

export const schoolDeliveryRoutes = router;
