import { Router } from 'express';
import { schoolStockController } from '../../controllers/school/stock.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/school/stocks - List stock for the school
router.get('/', schoolStockController.listStock);

// GET /api/school/stocks/summary - Get stock summary
router.get('/summary', schoolStockController.getStockSummary);

export const schoolStockRoutes = router;
