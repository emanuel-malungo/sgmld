import api from '../../utils/api.utils';

export interface MunicipalityRequest {
	id: string;
	school: string;
	date: string;
	items: string;
	status: 'pending' | 'accepted' | 'denied' | 'escalated';
	availability: 'available' | 'unavailable' | '-';
	origin: 'incoming' | 'outgoing';
}

export class MunicipalityRequestService {
	async listRequests(): Promise<MunicipalityRequest[]> {
		const response = await api.get<{ status: string, data: MunicipalityRequest[] }>('/api/municipality/requests');
		return response.data.data;
	}

	async updateStatus(id: string, action: 'APPROVE' | 'DENY' | 'ESCALATE', denialReason?: string): Promise<{ message: string }> {
		const response = await api.patch<{ status: string, message: string }>(`/api/municipality/requests/${id}/status`, {
			action,
			denialReason
		});
		return response.data;
	}

	async createRequest(data: { disciplineId: string, classId: string, quantity: number }): Promise<{ message: string }> {
		const response = await api.post<{ status: string, message: string }>('/api/municipality/requests', data);
		return response.data;
	}
}

export const municipalityRequestService = new MunicipalityRequestService();
