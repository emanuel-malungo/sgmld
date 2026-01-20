import api from '../../utils/api.utils';
import type {
	Alert,
	AlertsListResponse,
	AlertResponse,
	AlertStatistics,
	AlertListParams,
	CreateAlertData,
	ResolveAlertData,
} from '../../types/ministry/alert.types';

// ==================================
// ALERT SERVICE
// ==================================

const BASE_URL = '/api/ministry/alerts';

class AlertService {
	/**
	 * Listar alertas com filtros e paginação
	 */
	async listAlerts(params?: AlertListParams): Promise<AlertsListResponse> {
		const response = await api.get<AlertsListResponse>(BASE_URL, { params });
		return response.data;
	}

	/**
	 * Obter alerta por ID
	 */
	async getAlertById(id: string): Promise<AlertResponse> {
		const response = await api.get<AlertResponse>(`${BASE_URL}/${id}`);
		return response.data;
	}

	/**
	 * Criar novo alerta manual
	 */
	async createAlert(data: CreateAlertData): Promise<AlertResponse> {
		const response = await api.post<AlertResponse>(BASE_URL, data);
		return response.data;
	}

	/**
	 * Resolver alerta
	 */
	async resolveAlert(id: string, data: ResolveAlertData): Promise<AlertResponse> {
		const response = await api.patch<AlertResponse>(`${BASE_URL}/${id}/resolve`, data);
		return response.data;
	}

	/**
	 * Obter estatísticas de alertas
	 */
	async getStatistics(): Promise<AlertStatistics> {
		const response = await api.get<{ status: string; data: AlertStatistics }>(`${BASE_URL}/statistics`);
		return response.data.data;
	}

	/**
	 * Obter alertas de alta prioridade não resolvidos
	 */
	async getHighPriorityAlerts(): Promise<Alert[]> {
		const response = await api.get<{ status: string; data: Alert[] }>(`${BASE_URL}/high-priority`);
		return response.data.data;
	}
}

export const alertService = new AlertService();
export default alertService;
