import { Router } from 'express';
import { provinceReportController } from '../../controllers/province/report.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/', authMiddleware, provinceReportController.getReportData);

export const provinceReportRoutes = router;
