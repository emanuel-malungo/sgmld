import api from '../../utils/api.utils';
import type { ProvinceRequest } from '../../types/province';

export class ProvinceRequestService {
    async listRequests(): Promise<ProvinceRequest[]> {
        const response = await api.get<{ status: string, data: ProvinceRequest[] }>('/api/province/requests');
        return response.data.data;
    }

    async updateStatus(id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', denialReason?: string): Promise<{ message: string }> {
        const response = await api.patch<{ status: string, message: string }>(`/api/province/requests/${id}/status`, {
            action,
            denialReason
        });
        return response.data;
    }

    async createRequest(data: { disciplineId: string, classId: string, quantity: number }): Promise<{ message: string }> {
        const response = await api.post<{ status: string, message: string }>('/api/province/requests', data);
        return response.data;
    }
}

export const provinceRequestService = new ProvinceRequestService();
