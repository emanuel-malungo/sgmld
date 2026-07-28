import { Router } from 'express';
import { municipalityRequestController } from '../../controllers/municipality/request.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', municipalityRequestController.list);
router.post('/', municipalityRequestController.create);
router.patch('/:id/status', municipalityRequestController.updateStatus);

export const municipalityRequestRoutes = router;
