import { Router } from 'express';
import { schoolRequestController } from '../../controllers/school/request.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/school/requests - List all requests for the school
router.get('/', schoolRequestController.listRequests);

// GET /api/school/requests/:id - Get request detail
router.get('/:id', schoolRequestController.getRequestDetail);

// POST /api/school/requests/batch - Create batch requests
router.post('/batch', schoolRequestController.createBatchRequests);

export const schoolRequestRoutes = router;
