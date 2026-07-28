import api from '../../utils/api.utils';
import type { ProvinceDelivery } from '../../types/province';

export class ProvinceDeliveryService {
    async listPending(): Promise<ProvinceDelivery[]> {
        const response = await api.get<{ status: string, data: ProvinceDelivery[] }>('/api/province/deliveries/pending');
        return response.data.data;
    }

    async listHistory(): Promise<ProvinceDelivery[]> {
        const response = await api.get<{ status: string, data: ProvinceDelivery[] }>('/api/province/deliveries/history');
        return response.data.data;
    }

    async confirmDelivery(id: string): Promise<{ message: string }> {
        const response = await api.post<{ status: string, message: string }>(`/api/province/deliveries/${id}/confirm`, {});
        return response.data;
    }
}

export const provinceDeliveryService = new ProvinceDeliveryService();
