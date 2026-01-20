import { Router } from 'express';
import * as profileController from '../../controllers/school/profile.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Todas as rotas são protegidas
router.use(authMiddleware);

// GET /api/school/profile
router.get('/', profileController.getProfile);

// PUT /api/school/profile/password
router.put('/password', profileController.changePassword);

export default router;
