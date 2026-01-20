import api from '../../utils/api.utils';
import type { MunicipalityAlert } from './alert.service';

export interface DashboardStats {
	totalSchools: number;
	pendingRequests: number;
	lotsInTransit: number;
	totalStock: number;
	recentAlerts: MunicipalityAlert[];
}

export const MunicipalityDashboardService = {
	getStats: async (): Promise<DashboardStats> => {
		const response = await api.get('/api/municipality/dashboard/stats');
		return response.data;
	}
};
