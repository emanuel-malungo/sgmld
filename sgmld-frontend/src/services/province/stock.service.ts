import api from '../../utils/api.utils';
import type { ProvinceStock } from '../../types/province';

export class ProvinceStockService {
    async listStock(): Promise<ProvinceStock[]> {
        const response = await api.get<{ status: string, data: ProvinceStock[] }>('/api/province/stocks');
        return response.data.data;
    }

    async getStockHistory(): Promise<any[]> {
        const response = await api.get<{ status: string, data: any[] }>('/api/province/stocks/history');
        return response.data.data;
    }

    async getReceivedLots(): Promise<any[]> {
        const response = await api.get<{ status: string, data: any[] }>('/api/province/stocks/received-lots');
        return response.data.data;
    }
}

export const provinceStockService = new ProvinceStockService();
