
import api from '../../utils/api.utils';
import type { ProvinceAlert } from '../../types/province';

export class ProvinceAlertService {
    async listAlerts(): Promise<ProvinceAlert[]> {
        const response = await api.get('/api/province/alerts');
        return response.data.data;
    }
}

export const provinceAlertService = new ProvinceAlertService();
