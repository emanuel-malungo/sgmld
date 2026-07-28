import api from '../../utils/api.utils';

export interface MinistryDashboardData {
    stats: {
        totalStock: number;
        totalSchools: number;
        activeRequests: number;
        activeMovements: number;
    };
    charts: {
        deliveryStatus: { status: string; count: number }[];
        deliveryTrend: { month: string; pedidos: number; entregas: number }[];
    };
    alerts: any[]; // Using any for alert flexibility, matching existing alert structure ideally
}

class MinistryDashboardService {
    async getDashboardStats(): Promise<MinistryDashboardData> {
        const response = await api.get<{ data: MinistryDashboardData }>('/api/ministry/dashboard');
        return response.data.data;
    }
}

export const ministryDashboardService = new MinistryDashboardService();
