import { Route, Routes } from 'react-router-dom';

// ==== Protected Routes ====
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';

// ==== Pages Auth ====
import { Login, ForgotPassword } from '../page/auth';

// ==== Pages Ministry ====
import { DashboardMinistry, InstitutionsMinistry, UsersMinistry, CatalogsMinistry, StockMinistry, LotsMinistry, LotDetailMinistry, RequestsMinistry, RequestDetailMinistry, TrackingMinistry, TrackingDetailMinistry, AlertsMinistry, ReportsMinistry, ProfileMinistry } from '../page/ministry';
import { DashboardMunicipality, SchoolsMunicipality, StockMunicipality, LotsMunicipality, RequestsMunicipality, TrackingMunicipality, TrackingDetailMunicipality, AlertsMunicipality, ReportsMunicipality, ProfileMunicipality, DeliveriesMunicipality } from '../page/municipality';
import { DashboardProvince, MunicipalitiesProvince, StockProvince, LotsProvince, RequestsProvince, TrackingProvince, TrackingDetailProvince, AlertsProvince, ReportsProvince, ProfileProvince, DeliveriesProvince } from '../page/province';
import { SchoolRequests, DashboardSchool, SchoolStock, SchoolRequestDetail, SchoolTracking, SchoolTrackingDetail, SchoolDeliveries, SchoolDeliveryHistory, SchoolProfile } from '../page/school';

export default function IndexRoutes() {
	return (
		<Routes>
			{/* ==== Public Routes (Login, etc) ==== */}
			<Route element={<PublicRoute />}>
				<Route path="/auth/login" element={<Login />} />
				<Route path="/auth/forgot-password" element={<ForgotPassword />} />
				<Route path="/" element={<Login />} />
			</Route>

			{/* ==== Protected Routes ==== */}

			{/* Ministry Routes */}
			<Route element={<ProtectedRoute allowedRoles={['MINISTRY']} />}>
				<Route path="/ministry/dashboard" element={<DashboardMinistry />} />
				<Route path="/ministry/institutions" element={<InstitutionsMinistry />} />
				<Route path="/ministry/users" element={<UsersMinistry />} />
				<Route path="/ministry/catalogs" element={<CatalogsMinistry />} />
				<Route path="/ministry/stock" element={<StockMinistry />} />
				<Route path="/ministry/lots" element={<LotsMinistry />} />
				<Route path="/ministry/lots/:id" element={<LotDetailMinistry />} />
				<Route path="/ministry/requests" element={<RequestsMinistry />} />
				<Route path="/ministry/requests/:id" element={<RequestDetailMinistry />} />
				<Route path="/ministry/tracking" element={<TrackingMinistry />} />
				<Route path="/ministry/tracking/:id" element={<TrackingDetailMinistry />} />
				<Route path="/ministry/alerts" element={<AlertsMinistry />} />
				<Route path="/ministry/reports" element={<ReportsMinistry />} />
				<Route path="/ministry/profile" element={<ProfileMinistry />} />
			</Route>

			{/* Province Routes */}
			<Route element={<ProtectedRoute allowedRoles={['PROVINCIAL']} />}>
				<Route path="/province/dashboard" element={<DashboardProvince />} />
				<Route path="/province/municipalities" element={<MunicipalitiesProvince />} />
				<Route path="/province/stock" element={<StockProvince />} />
				<Route path="/province/lots" element={<LotsProvince />} />
				<Route path="/province/requests" element={<RequestsProvince />} />
				<Route path="/province/tracking" element={<TrackingProvince />} />
				<Route path="/province/tracking/:id" element={<TrackingDetailProvince />} />
				<Route path="/province/deliveries" element={<DeliveriesProvince />} />
				<Route path="/province/alerts" element={<AlertsProvince />} />
				<Route path="/province/reports" element={<ReportsProvince />} />
				<Route path="/province/profile" element={<ProfileProvince />} />
			</Route>

			{/* Municipality Routes */}
			<Route element={<ProtectedRoute allowedRoles={['MUNICIPAL']} />}>
				<Route path="/municipality/dashboard" element={<DashboardMunicipality />} />
				<Route path="/municipality/schools" element={<SchoolsMunicipality />} />
				<Route path="/municipality/stock" element={<StockMunicipality />} />
				<Route path="/municipality/lots" element={<LotsMunicipality />} />
				<Route path="/municipality/requests" element={<RequestsMunicipality />} />
				<Route path="/municipality/tracking" element={<TrackingMunicipality />} />
				<Route path="/municipality/tracking/:id" element={<TrackingDetailMunicipality />} />
				<Route path="/municipality/alerts" element={<AlertsMunicipality />} />
				<Route path="/municipality/reports" element={<ReportsMunicipality />} />
				<Route path="/municipality/profile" element={<ProfileMunicipality />} />
				<Route path="/municipality/deliveries" element={<DeliveriesMunicipality />} />
			</Route>

			{/* School Routes */}
			<Route element={<ProtectedRoute allowedRoles={['SCHOOL']} />}>
				<Route path="/school/dashboard" element={<DashboardSchool />} />
				<Route path="/school/requests" element={<SchoolRequests />} />
				<Route path="/school/requests/:id" element={<SchoolRequestDetail />} />
				<Route path="/school/stock" element={<SchoolStock />} />
				<Route path="/school/tracking" element={<SchoolTracking />} />
				<Route path="/school/tracking/:id" element={<SchoolTrackingDetail />} />
				<Route path="/school/deliveries" element={<SchoolDeliveries />} />
				<Route path="/school/delivery-history" element={<SchoolDeliveryHistory />} />
				<Route path="/school/profile" element={<SchoolProfile />} />
			</Route>

			{/* Fallback for unknown routes - Redirect to home which handles redirection */}
			<Route path="*" element={<Login />} />
		</Routes>
	);
}