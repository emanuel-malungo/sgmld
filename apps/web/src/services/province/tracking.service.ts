import api from '../../utils/api.utils';
import type { ProvinceTracking } from '../../types/province';

export class ProvinceTrackingService {
    async listTracking(): Promise<ProvinceTracking[]> {
        const response = await api.get<{ status: string, data: ProvinceTracking[] }>('/api/province/tracking');
        return response.data.data;
    }
}

export const provinceTrackingService = new ProvinceTrackingService();
