import { Router } from 'express';
import { provinceProfileController } from '../../controllers/province/profile.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

router.get('/', provinceProfileController.list);
router.put('/', provinceProfileController.updateProfile);
router.put('/password', provinceProfileController.updatePassword);

export const provinceProfileRoutes = router;
