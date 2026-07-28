import api from '../../utils/api.utils';
import type {
	Stock,
	StocksListResponse,
	StockHistoryListResponse,
	StockResponse,
	StockStatistics,
	StockAvailabilityResult,
	StockByInstitutionResponse,
	StockListParams,
	StockHistoryListParams,
	ManualAdjustmentData,
	CheckAvailabilityData,
} from '../../types/ministry/stock.types';

// ==================================
// STOCK SERVICE
// ==================================

const BASE_URL = '/api/ministry/stocks';

class StockService {
	/**
	 * Listar stocks com filtros e paginação
	 */
	async listStocks(params?: StockListParams): Promise<StocksListResponse> {
		const response = await api.get<StocksListResponse>(BASE_URL, { params });
		return response.data;
	}

	/**
	 * Obter stock por ID
	 */
	async getStockById(id: string): Promise<StockResponse> {
		const response = await api.get<StockResponse>(`${BASE_URL}/${id}`);
		return response.data;
	}

	/**
	 * Obter stocks de uma instituição específica
	 */
	async getStockByInstitution(institutionId: string): Promise<StockByInstitutionResponse> {
		const response = await api.get<StockByInstitutionResponse>(`${BASE_URL}/institution/${institutionId}`);
		return response.data;
	}

	/**
	 * Obter estatísticas globais de stock
	 */
	async getStatistics(): Promise<StockStatistics> {
		const response = await api.get<StockStatistics>(`${BASE_URL}/stats`);
		return response.data;
	}

	/**
	 * Listar histórico de movimentações
	 */
	async listHistory(params?: StockHistoryListParams): Promise<StockHistoryListResponse> {
		const response = await api.get<StockHistoryListResponse>(`${BASE_URL}/history`, { params });
		return response.data;
	}

	/**
	 * Realizar ajuste manual de stock
	 * (Disponível apenas para Ministério)
	 */
	async manualAdjustment(data: ManualAdjustmentData): Promise<StockResponse> {
		const response = await api.post<StockResponse>(`${BASE_URL}/adjust`, data);
		return response.data;
	}

	/**
	 * Verificar disponibilidade de stock
	 */
	async checkAvailability(data: CheckAvailabilityData): Promise<StockAvailabilityResult> {
		const response = await api.post<StockAvailabilityResult>(`${BASE_URL}/check-availability`, data);
		return response.data;
	}
}

export const stockService = new StockService();
export default stockService;
