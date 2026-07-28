import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { ENV } from './utils/env.utils';
import { authRoutes } from './routes/auth.routes';
import { ministryUserRoutes } from './routes/ministry/user.routes';
import { institutionRoutes } from './routes/ministry/institution.routes';
import requestRoutes from './routes/ministry/request.routes';
import lotRoutes from './routes/ministry/lot.routes';
import movementRoutes from './routes/ministry/movement.routes';
import stockRoutes from './routes/ministry/stock.routes';
import catalogRoutes from './routes/ministry/catalog.routes';
import alertRoutes from './routes/ministry/alert.routes';
import { ministryDashboardRoutes } from './routes/ministry/dashboard.routes';
import { ministryProfileRoutes } from './routes/ministry/profile.routes';
import ministryReportRoutes from './routes/ministry/report.routes';
import { provinceProfileRoutes } from './routes/province/profile.routes';
import { provinceRequestRoutes } from './routes/province/request.routes';
import { provinceLotRoutes } from './routes/province/lot.routes';
import { provinceStockRoutes } from './routes/province/stock.routes';
import { provinceDeliveryRoutes } from './routes/province/delivery.routes';
import { provinceTrackingRoutes } from './routes/province/tracking.routes';
import { provinceMunicipalityRoutes } from './routes/province/municipality.routes';
import provinceAlertRoutes from './routes/province/alert.routes';
import { provinceReportRoutes } from './routes/province/report.routes';
import provinceDashboardRoutes from './routes/province/dashboard.routes';
import { municipalityRequestRoutes } from './routes/municipality/request.routes';
import { municipalityDashboardRoutes } from './routes/municipality/dashboard.routes';
import { municipalityProfileRoutes } from './routes/municipality/profile.routes';
import { municipalityAlertRoutes } from './routes/municipality/alert.routes';
import { municipalityReportRoutes } from './routes/municipality/report.routes';
import { municipalityDeliveryRoutes } from './routes/municipality/delivery.routes';
import { municipalityLotRoutes } from './routes/municipality/lot.routes';
import municipalitySchoolRoutes from './routes/municipality/school.routes';
import municipalityStockRoutes from './routes/municipality/stock.routes';
import { schoolRequestRoutes } from './routes/school/request.routes';
import { schoolStockRoutes } from './routes/school/stock.routes';
import { schoolDeliveryRoutes } from './routes/school/delivery.routes';
import { schoolTrackingRoutes } from './routes/school/tracking.routes';
import schoolDashboardRoutes from './routes/school/dashboard.routes';
import schoolProfileRoutes from './routes/school/profile.routes';

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
	origin: ENV.CORS_ORIGIN || '*',
	credentials: true
}));
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);

// ====== Ministry Routes ======
app.use('/api/ministry/users', ministryUserRoutes);
app.use('/api/ministry/institutions', institutionRoutes);
app.use('/api/ministry/requests', requestRoutes);
app.use('/api/ministry/lots', lotRoutes);
app.use('/api/ministry/movements', movementRoutes);
app.use('/api/ministry/stocks', stockRoutes);
app.use('/api/ministry/catalogs', catalogRoutes);
app.use('/api/ministry/alerts', alertRoutes);
app.use('/api/ministry/dashboard', ministryDashboardRoutes);
app.use('/api/ministry/reports', ministryReportRoutes);
app.use('/api/ministry/profile', ministryProfileRoutes);

// ====== Municipality Routes ======
app.use('/api/municipality/requests', municipalityRequestRoutes);
app.use('/api/municipality/profile', municipalityProfileRoutes);
app.use('/api/municipality/dashboard', municipalityDashboardRoutes);
app.use('/api/municipality/alerts', municipalityAlertRoutes);
app.use('/api/municipality/reports', municipalityReportRoutes);
app.use('/api/municipality/deliveries', municipalityDeliveryRoutes);
app.use('/api/municipality/lots', municipalityLotRoutes);
app.use('/api/municipality/schools', municipalitySchoolRoutes);
app.use('/api/municipality/stock', municipalityStockRoutes);

// ====== Province Routes ======
app.use('/api/province/profile', provinceProfileRoutes);
app.use('/api/province/requests', provinceRequestRoutes);
app.use('/api/province/lots', provinceLotRoutes);
app.use('/api/province/stocks', provinceStockRoutes);
app.use('/api/province/deliveries', provinceDeliveryRoutes);
app.use('/api/province/tracking', provinceTrackingRoutes);
app.use('/api/province/municipalities', provinceMunicipalityRoutes);
app.use('/api/province/alerts', provinceAlertRoutes);
app.use('/api/province/reports', provinceReportRoutes); // Registered report routes
app.use('/api/province/dashboard', provinceDashboardRoutes);

// ====== School Routes ======
app.use('/api/school/requests', schoolRequestRoutes);
app.use('/api/school/stocks', schoolStockRoutes);
app.use('/api/school/deliveries', schoolDeliveryRoutes);
app.use('/api/school/tracking', schoolTrackingRoutes);
app.use('/api/school/dashboard', schoolDashboardRoutes);
app.use('/api/school/profile', schoolProfileRoutes);

// Basic Health Check
app.get('/', (req, res) => {
	res.status(200).json({
		status: 'success',
		message: 'SGMLD Backend API is running 🚀',
		timestamp: new Date().toISOString()
	});
});

export { app };
