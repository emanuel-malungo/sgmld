import api from '../../utils/api.utils';

export interface OperationalMetrics {
	todayEntries: number;
	todayExits: number;
	fulfilledRequests: number;
	fulfillmentRate: number;
	activeAlerts: number;
	alertsTrend: number;
}

export interface RecentMovement {
	item: string;
	type: string;
	quantity: number;
	status: string;
	createdAt: Date;
	description: string;
}

export interface RegionalDistribution {
	region: string;
	value: number;
	count: number;
}

export interface DeficitByRegion {
	region: string;
	deficitCount: number;
	deficitQuantity: number;
}

export interface LogisticsMetrics {
	avgDeliveryTime: string;
	successRate: string;
	booksDistributed: number;
}

class MinistryReportService {
	async getOperationalMetrics(): Promise<OperationalMetrics> {
		const response = await api.get<{ data: OperationalMetrics }>('/api/ministry/reports/operational-metrics');
		return response.data.data;
	}

	async getRecentMovements(limit: number = 10): Promise<RecentMovement[]> {
		const response = await api.get<{ data: RecentMovement[] }>(`/api/ministry/reports/recent-movements?limit=${limit}`);
		return response.data.data;
	}

	async getRegionalDistribution(): Promise<RegionalDistribution[]> {
		const response = await api.get<{ data: RegionalDistribution[] }>('/api/ministry/reports/regional-distribution');
		return response.data.data;
	}

	async getDeficitByRegion(): Promise<DeficitByRegion[]> {
		const response = await api.get<{ data: DeficitByRegion[] }>('/api/ministry/reports/deficit-by-region');
		return response.data.data;
	}

	async getLogisticsMetrics(): Promise<LogisticsMetrics> {
		const response = await api.get<{ data: LogisticsMetrics }>('/api/ministry/reports/logistics-metrics');
		return response.data.data;
	}
}

export const ministryReportService = new MinistryReportService();
