import api from '../../utils/api.utils';

export interface StockItem {
	id: string;
	discipline: string;
	schoolClass: string;
	quantity: number;
	status: 'available' | 'out_of_stock';
	lastUpdated: string;
}

export interface StockHistory {
	id: string;
	action: 'ENTRY' | 'EXIT' | 'ADJUSTMENT';
	quantity: number;
	discipline: string;
	schoolClass: string;
	origin: string;
	responsible: string;
	description: string;
	createdAt: string;
}

export interface ReceivedLot {
	id: string;
	lotCode: string;
	trackingCode: string;
	origin: string;
	discipline: string;
	schoolClass: string;
	quantity: number;
	departureDate: string;
	arrivalDate?: string;
	createdAt: string;
}

export class MunicipalityStockService {
	async getStock(): Promise<StockItem[]> {
		const response = await api.get<{ success: boolean; data: StockItem[] }>('/api/municipality/stock');
		return response.data.data;
	}

	async getStockHistory(limit: number = 50): Promise<StockHistory[]> {
		const response = await api.get<{ success: boolean; data: StockHistory[] }>(
			`/api/municipality/stock/history?limit=${limit}`
		);
		return response.data.data;
	}

	async getReceivedLots(): Promise<ReceivedLot[]> {
		const response = await api.get<{ success: boolean; data: ReceivedLot[] }>(
			'/api/municipality/stock/received-lots'
		);
		return response.data.data;
	}
}

export const municipalityStockService = new MunicipalityStockService();
