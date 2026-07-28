import { Router } from 'express';
import { provinceDeliveryController } from '../../controllers/province/delivery.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/pending', provinceDeliveryController.listPending);
router.get('/history', provinceDeliveryController.listHistory);
router.post('/:id/confirm', provinceDeliveryController.confirm);

export const provinceDeliveryRoutes = router;
