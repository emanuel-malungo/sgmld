import { Router } from 'express';
import { MunicipalitySchoolController } from '../../controllers/municipality/school.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const controller = new MunicipalitySchoolController();

router.get('/', authMiddleware, controller.listSchools);

export default router;
