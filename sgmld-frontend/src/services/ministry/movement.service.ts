import api from '../../utils/api.utils';
import type {
	MovementsListResponse,
	MovementResponse,
	MovementStatistics,
	MovementListParams,
	CreateMovementData,
	ConfirmReceiptData,
	UpdateMovementStatusData,
	CreateMovementAlertData,
} from '../../types/ministry/movement.types';

// ==================================
// MOVEMENT SERVICE
// ==================================

const BASE_URL = '/api/ministry/movements';

class MovementService {
	/**
	 * Listar movimentações com filtros e paginação
	 */
	async listMovements(params?: MovementListParams): Promise<MovementsListResponse> {
		const response = await api.get<MovementsListResponse>(BASE_URL, { params });
		return response.data;
	}

	/**
	 * Obter movimentação por ID
	 */
	async getMovementById(id: string): Promise<MovementResponse> {
		const response = await api.get<MovementResponse>(`${BASE_URL}/${id}`);
		return response.data;
	}

	/**
	 * Criar nova movimentação
	 */
	async createMovement(data: CreateMovementData): Promise<MovementResponse> {
		const response = await api.post<MovementResponse>(BASE_URL, data);
		return response.data;
	}

	/**
	 * Confirmar recebimento (Destino)
	 */
	async confirmReceipt(id: string, data: ConfirmReceiptData = {}): Promise<MovementResponse> {
		const response = await api.post<MovementResponse>(`${BASE_URL}/${id}/confirm`, data);
		return response.data;
	}

	/**
	 * Atualizar status da movimentação
	 */
	async updateMovementStatus(id: string, data: UpdateMovementStatusData): Promise<MovementResponse> {
		const response = await api.patch<MovementResponse>(`${BASE_URL}/${id}/status`, data);
		return response.data;
	}

	/**
	 * Criar alerta para movimentação
	 */
	async createAlert(id: string, data: CreateMovementAlertData): Promise<any> {
		const response = await api.post(`${BASE_URL}/${id}/alerts`, data);
		return response.data;
	}

	/**
	 * Verificar e atualizar movimentações atrasadas
	 */
	async checkDelayedMovements(): Promise<{ processed: number }> {
		const response = await api.post(`${BASE_URL}/check-delayed`);
		return response.data;
	}

	/**
	 * Obter estatísticas
	 */
	async getStatistics(): Promise<MovementStatistics> {
		const response = await api.get<{ status: string; data: MovementStatistics }>(`${BASE_URL}/stats`);
		return response.data.data;
	}
}

export const movementService = new MovementService();
export default movementService;
