import api from '../../utils/api.utils';

export interface SchoolRequest {
	id: string;
	requesterId: string;
	disciplineId: string;
	classId: string;
	quantity: number;
	status: 'PENDING' | 'ACCEPTED' | 'DENIED' | 'COMPLETED';
	denialReason?: string;
	createdAt: string;
	discipline: {
		id: string;
		name: string;
	};
	schoolClass: {
		id: string;
		name: string;
	};
}

export interface RequestHistory {
	status: string;
	date: string;
	note: string;
}

export interface SchoolRequestDetail extends SchoolRequest {
	history: RequestHistory[];
}

export interface CreateBatchRequestsInput {
	disciplineIds: string[];
	classIds: string[];
	quantity: number;
}

export interface BatchRequestsResponse {
	count: number;
	message: string;
}

class SchoolRequestService {
	async listRequests(filters?: { status?: string; search?: string }): Promise<SchoolRequest[]> {
		const params = new URLSearchParams();
		if (filters?.status) params.append('status', filters.status);
		if (filters?.search) params.append('search', filters.search);

		const response = await api.get<{ data: SchoolRequest[] }>(
			`/api/school/requests?${params.toString()}`
		);
		return response.data.data;
	}

	async getRequestDetail(id: string): Promise<SchoolRequestDetail> {
		const response = await api.get<{ data: SchoolRequestDetail }>(
			`/api/school/requests/${id}`
		);
		return response.data.data;
	}

	async createBatchRequests(data: CreateBatchRequestsInput): Promise<BatchRequestsResponse> {
		const response = await api.post<{ data: BatchRequestsResponse }>(
			'/api/school/requests/batch',
			data
		);
		return response.data.data;
	}
}

export const schoolRequestService = new SchoolRequestService();
