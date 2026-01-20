import { Router } from 'express';
import { provinceLotController } from '../../controllers/province/lot.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', provinceLotController.list);
router.get('/received', provinceLotController.listReceived);
router.get('/sent', provinceLotController.listSent);
router.post('/send-to-municipality', provinceLotController.sendToMunicipality);

export const provinceLotRoutes = router;
