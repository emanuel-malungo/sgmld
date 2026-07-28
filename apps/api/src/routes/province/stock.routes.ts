import { Router } from 'express';
import { provinceStockController } from '../../controllers/province/stock.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', provinceStockController.list);
router.get('/history', provinceStockController.getHistory);
router.get('/received-lots', provinceStockController.getReceivedLots);

export const provinceStockRoutes = router;
