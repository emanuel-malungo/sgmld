import { Router } from 'express';
import { provinceMunicipalityController } from '../../controllers/province/municipality.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', provinceMunicipalityController.list);

export const provinceMunicipalityRoutes = router;
