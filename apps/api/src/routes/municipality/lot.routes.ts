import { Router } from 'express';
import { municipalityLotController } from '../../controllers/municipality/lot.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', municipalityLotController.list);
router.post('/send-to-school', municipalityLotController.sendToSchool);

export const municipalityLotRoutes = router;
