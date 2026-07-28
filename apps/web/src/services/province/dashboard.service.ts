
import api from '../../utils/api.utils';

export interface DashboardStats {
    totalMunicipalities: number;
    pendingRequests: number;
    inTransitLots: number;
    totalStock: number;
}

export interface DashboardChartItem {
    name: string;
    stock: number;
    requests: number;
}

export interface DashboardData {
    stats: DashboardStats;
    chart: DashboardChartItem[];
}

export class ProvinceDashboardService {
    async getDashboardData(): Promise<DashboardData> {
        const response = await api.get('/api/province/dashboard');
        return response.data.data;
    }
}

export const provinceDashboardService = new ProvinceDashboardService();
