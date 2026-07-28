import { Router } from 'express';
import { municipalityProfileController } from '../../controllers/municipality/profile.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

router.get('/', municipalityProfileController.list);
router.put('/', municipalityProfileController.updateProfile);
router.put('/password', municipalityProfileController.updatePassword);

export const municipalityProfileRoutes = router;
