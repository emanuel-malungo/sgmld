import api from '../../utils/api.utils';

export interface SchoolStock {
	id: string;
	institutionId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	updatedAt: string;
	discipline: {
		id: string;
		name: string;
	};
	schoolClass: {
		id: string;
		name: string;
	};
}

export interface StockSummary {
	totalItems: number;
	totalQuantity: number;
	lowStockItems: number;
}

class SchoolStockService {
	async listStock(search?: string): Promise<SchoolStock[]> {
		const params = new URLSearchParams();
		if (search) params.append('search', search);

		const response = await api.get<{ data: SchoolStock[] }>(
			`/api/school/stocks?${params.toString()}`
		);
		return response.data.data;
	}

	async getStockSummary(): Promise<StockSummary> {
		const response = await api.get<{ data: StockSummary }>(
			'/api/school/stocks/summary'
		);
		return response.data.data;
	}
}

export const schoolStockService = new SchoolStockService();
