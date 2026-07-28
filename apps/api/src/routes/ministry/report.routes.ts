import { Router } from 'express';
import { ministryReportController } from '../../controllers/ministry/report.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware
router.use(authMiddleware);

// Routes
router.get('/operational-metrics', ministryReportController.getOperationalMetrics.bind(ministryReportController));
router.get('/recent-movements', ministryReportController.getRecentMovements.bind(ministryReportController));
router.get('/regional-distribution', ministryReportController.getRegionalDistribution.bind(ministryReportController));
router.get('/deficit-by-region', ministryReportController.getDeficitByRegion.bind(ministryReportController));
router.get('/logistics-metrics', ministryReportController.getLogisticsMetrics.bind(ministryReportController));

export default router;
