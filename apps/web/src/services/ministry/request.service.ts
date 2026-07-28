import api from '../../utils/api.utils';
import type {
	RequestsListResponse,
	RequestResponse,
	RequestListParams,
	CreateRequestData,
	DenyRequestData,
} from '../../types/ministry/request.types';

// ==================================
// REQUEST SERVICE
// ==================================

const BASE_URL = '/api/ministry/requests';

class RequestService {
	/**
	 * Listar pedidos com filtros e paginação
	 */
	async listRequests(params?: RequestListParams): Promise<RequestsListResponse> {
		const response = await api.get<RequestsListResponse>(BASE_URL, { params });
		return response.data;
	}

	/**
	 * Obter pedido por ID
	 */
	async getRequestById(id: string): Promise<RequestResponse> {
		const response = await api.get<RequestResponse>(`${BASE_URL}/${id}`);
		return response.data;
	}

	/**
	 * Criar novo pedido (Apenas escolas)
	 */
	async createRequest(data: CreateRequestData): Promise<RequestResponse> {
		const response = await api.post<RequestResponse>(BASE_URL, data);
		return response.data;
	}

	/**
	 * Aceitar pedido (Ministério/Província)
	 */
	async acceptRequest(id: string): Promise<RequestResponse> {
		const response = await api.patch<RequestResponse>(`${BASE_URL}/${id}/accept`);
		return response.data;
	}

	/**
	 * Recusar pedido com motivo
	 */
	async denyRequest(id: string, data: DenyRequestData): Promise<RequestResponse> {
		const response = await api.patch<RequestResponse>(`${BASE_URL}/${id}/deny`, data);
		return response.data;
	}

	/**
	 * Completar pedido
	 */
	async completeRequest(id: string): Promise<RequestResponse> {
		const response = await api.patch<RequestResponse>(`${BASE_URL}/${id}/complete`);
		return response.data;
	}
}

export const requestService = new RequestService();
export default requestService;
