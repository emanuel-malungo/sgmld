import { Router } from 'express';
import { provinceRequestController } from '../../controllers/province/request.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', provinceRequestController.list);
router.post('/', provinceRequestController.create);
router.patch('/:id/status', provinceRequestController.updateStatus);

export const provinceRequestRoutes = router;
