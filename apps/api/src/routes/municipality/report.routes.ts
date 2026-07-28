import { Router } from 'express';
import { municipalityReportController } from '../../controllers/municipality/report.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

router.get('/', municipalityReportController.getReportData);

export const municipalityReportRoutes = router;
