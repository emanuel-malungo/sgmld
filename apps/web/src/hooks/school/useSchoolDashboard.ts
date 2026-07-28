import { useQuery } from '@tanstack/react-query';
import api from '../../utils/api.utils';

export interface DashboardStats {
	totalStock: number;
	pendingRequests: number;
	inTransit: number;
	lotsToConfirm: number;
}

export interface ChartData {
	month: string;
	recebidos: number;
	distribuidos: number;
}

export interface Activity {
	id: string;
	type: 'success' | 'warning' | 'info' | 'error';
	title: string;
	description: string;
	date: string;
}

export interface DashboardResponse {
	stats: DashboardStats;
	chart: ChartData[];
	activities: Activity[];
}

export const useSchoolDashboard = () => {
	return useQuery({
		queryKey: ['school-dashboard'],
		queryFn: async () => {
			const response = await api.get<{ status: string; data: DashboardResponse }>('api/school/dashboard');
			return response.data.data;
		},
		refetchInterval: 30000, // Refetch every 30 seconds to keep data fresh
	});
};
