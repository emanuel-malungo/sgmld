import { Router } from 'express';
import { municipalityDeliveryController } from '../../controllers/municipality/delivery.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', municipalityDeliveryController.list);
router.patch('/:id/confirm', municipalityDeliveryController.confirm);

export const municipalityDeliveryRoutes = router;
