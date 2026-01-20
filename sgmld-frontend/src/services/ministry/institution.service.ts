import api from '../../utils/api.utils';
import type {
	InstitutionsListResponse,
	InstitutionResponse,
	InstitutionsListParams,
	CreateInstitutionData,
	UpdateInstitutionData,
} from '../../types/ministry/institution.types';

// ==================================
// INSTITUTION SERVICE
// ==================================

const BASE_URL = '/api/ministry/institutions';

class InstitutionService {
	/**
	 * Listar instituições com paginação e filtro por tipo
	 */
	async list(params?: InstitutionsListParams): Promise<InstitutionsListResponse> {
		const response = await api.get<InstitutionsListResponse>(BASE_URL, { params });
		return response.data;
	}

	/**
	 * Buscar instituição por ID
	 */
	async findById(id: string): Promise<InstitutionResponse> {
		const response = await api.get<InstitutionResponse>(`${BASE_URL}/${id}`);
		return response.data;
	}

	/**
	 * Criar nova instituição
	 */
	async create(data: CreateInstitutionData): Promise<InstitutionResponse> {
		const response = await api.post<InstitutionResponse>(BASE_URL, data);
		return response.data;
	}

	/**
	 * Atualizar instituição
	 */
	async update(id: string, data: UpdateInstitutionData): Promise<InstitutionResponse> {
		const response = await api.put<InstitutionResponse>(`${BASE_URL}/${id}`, data);
		return response.data;
	}

	/**
	 * Excluir instituição
	 */
	async delete(id: string): Promise<InstitutionResponse> {
		const response = await api.delete<InstitutionResponse>(`${BASE_URL}/${id}`);
		return response.data;
	}
}

export const institutionService = new InstitutionService();
export default institutionService;
