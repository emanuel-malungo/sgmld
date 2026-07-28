import api from '../../utils/api.utils';
import type {
	LotsListResponse,
	LotResponse,
	BatchLotResponse,
	LotStatistics,
	LotListParams,
	CreateLotData,
	CreateBatchLotData,
	UpdateLotStatusData,
	AddLotHistoryData,
} from '../../types/ministry/lot.types';

// ==================================
// LOT SERVICE
// ==================================

const BASE_URL = '/api/ministry/lots';

class LotService {
	/**
	 * Listar lotes com filtros e paginação
	 */
	async listLots(params?: LotListParams): Promise<LotsListResponse> {
		const response = await api.get<LotsListResponse>(BASE_URL, { params });
		return response.data;
	}

	/**
	 * Obter lote por ID
	 */
	async getLotById(id: string): Promise<LotResponse> {
		const response = await api.get<LotResponse>(`${BASE_URL}/${id}`);
		return response.data;
	}

	/**
	 * Criar novo lote
	 */
	async createLot(data: CreateLotData): Promise<LotResponse> {
		const response = await api.post<LotResponse>(BASE_URL, data);
		return response.data;
	}

	/**
	 * Criar lotes em batch
	 */
	async createBatchLots(data: CreateBatchLotData): Promise<BatchLotResponse> {
		const response = await api.post<BatchLotResponse>(`${BASE_URL}/batch`, data);
		return response.data;
	}

	/**
	 * Atualizar status do lote
	 */
	async updateLotStatus(id: string, data: UpdateLotStatusData): Promise<LotResponse> {
		const response = await api.patch<LotResponse>(`${BASE_URL}/${id}/status`, data);
		return response.data;
	}

	/**
	 * Adicionar entrada ao histórico
	 */
	async addHistoryEntry(id: string, data: AddLotHistoryData): Promise<LotResponse> {
		const response = await api.post<LotResponse>(`${BASE_URL}/${id}/history`, data);
		return response.data;
	}

	/**
	 * Obter estatísticas dos lotes
	 */
	async getStatistics(): Promise<LotStatistics> {
		const response = await api.get<{ status: string; data: LotStatistics }>(`${BASE_URL}/stats`);
		return response.data.data;
	}
}

export const lotService = new LotService();
export default lotService;
