import { Router } from 'express';
import { ministryProfileController } from '../../controllers/ministry/profile.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

router.get('/', ministryProfileController.list);
router.put('/', ministryProfileController.updateProfile);
router.put('/password', ministryProfileController.updatePassword);

export const ministryProfileRoutes = router;
