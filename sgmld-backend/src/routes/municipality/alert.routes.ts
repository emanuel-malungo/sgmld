import { Router } from 'express';
import { municipalityAlertController } from '../../controllers/municipality/alert.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', municipalityAlertController.list);
router.patch('/:id/resolve', municipalityAlertController.resolve);

export const municipalityAlertRoutes = router;
