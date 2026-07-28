import { Router } from 'express';
import { municipalityStockController } from '../../controllers/municipality/stock.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware
router.use(authMiddleware);

// Routes
router.get('/', municipalityStockController.getStock.bind(municipalityStockController));
router.get('/history', municipalityStockController.getStockHistory.bind(municipalityStockController));
router.get('/received-lots', municipalityStockController.getReceivedLots.bind(municipalityStockController));

export default router;
