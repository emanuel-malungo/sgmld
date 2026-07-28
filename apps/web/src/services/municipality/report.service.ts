import api from '../../utils/api.utils';

export interface MunicipalityReportData {
	schoolDistribution: {
		name: string;
		value: number;
		percentage: number;
	}[];
	requestStats: {
		status: string;
		count: number;
		percentage: number;
	}[];
	summary: {
		totalMovements: number;
		fulfillmentRate: number;
		activeAlerts: number;
	};
}

export const municipalityReportService = {
	async getReports(): Promise<MunicipalityReportData> {
		const response = await api.get<{ status: string; data: MunicipalityReportData }>('/api/municipality/reports');
		return response.data.data;
	}
};
