import api from '../../utils/api.utils';
import type {
	DisciplinesListResponse,
	DisciplineResponse,
	SchoolClassesListResponse,
	SchoolClassResponse,
	CatalogListParams,
	CreateDisciplineData,
	UpdateDisciplineData,
	CreateSchoolClassData,
	UpdateSchoolClassData,
	Discipline,
	SchoolClass,
} from '../../types/ministry/catalog.types';

// ==================================
// CATALOG SERVICE
// ==================================

const BASE_URL = '/api/ministry/catalogs';

class CatalogService {
	// ---------------------------
	// DISCIPLINAS
	// ---------------------------

	/**
	 * Listar disciplinas com paginação e busca
	 */
	async listDisciplines(params?: CatalogListParams): Promise<DisciplinesListResponse> {
		const response = await api.get<DisciplinesListResponse>(`${BASE_URL}/disciplines`, { params });
		return response.data;
	}

	/**
	 * Listar todas as disciplinas ativas (sem paginação)
	 */
	async getAllActiveDisciplines(): Promise<Discipline[]> {
		const response = await api.get<{ success: boolean; data: Discipline[] }>(`${BASE_URL}/disciplines/active`);
		return response.data.data;
	}

	/**
	 * Obter disciplina por ID
	 */
	async getDisciplineById(id: string): Promise<DisciplineResponse> {
		const response = await api.get<DisciplineResponse>(`${BASE_URL}/disciplines/${id}`);
		return response.data;
	}

	/**
	 * Criar nova disciplina
	 */
	async createDiscipline(data: CreateDisciplineData): Promise<DisciplineResponse> {
		const response = await api.post<DisciplineResponse>(`${BASE_URL}/disciplines`, data);
		return response.data;
	}

	/**
	 * Atualizar disciplina
	 */
	async updateDiscipline(id: string, data: UpdateDisciplineData): Promise<DisciplineResponse> {
		const response = await api.put<DisciplineResponse>(`${BASE_URL}/disciplines/${id}`, data);
		return response.data;
	}

	/**
	 * Alternar status da disciplina
	 */
	async toggleDisciplineStatus(id: string): Promise<DisciplineResponse> {
		const response = await api.patch<DisciplineResponse>(`${BASE_URL}/disciplines/${id}/toggle-status`);
		return response.data;
	}

	// ---------------------------
	// CLASSES
	// ---------------------------

	/**
	 * Listar classes com paginação e busca
	 */
	async listSchoolClasses(params?: CatalogListParams): Promise<SchoolClassesListResponse> {
		const response = await api.get<SchoolClassesListResponse>(`${BASE_URL}/classes`, { params });
		return response.data;
	}

	/**
	 * Listar todas as classes ativas (sem paginação)
	 */
	async getAllActiveSchoolClasses(): Promise<SchoolClass[]> {
		const response = await api.get<{ success: boolean; data: SchoolClass[] }>(`${BASE_URL}/classes/active`);
		return response.data.data;
	}

	/**
	 * Obter classe por ID
	 */
	async getSchoolClassById(id: string): Promise<SchoolClassResponse> {
		const response = await api.get<SchoolClassResponse>(`${BASE_URL}/classes/${id}`);
		return response.data;
	}

	/**
	 * Criar nova classe
	 */
	async createSchoolClass(data: CreateSchoolClassData): Promise<SchoolClassResponse> {
		const response = await api.post<SchoolClassResponse>(`${BASE_URL}/classes`, data);
		return response.data;
	}

	/**
	 * Atualizar classe
	 */
	async updateSchoolClass(id: string, data: UpdateSchoolClassData): Promise<SchoolClassResponse> {
		const response = await api.put<SchoolClassResponse>(`${BASE_URL}/classes/${id}`, data);
		return response.data;
	}

	/**
	 * Alternar status da classe
	 */
	async toggleSchoolClassStatus(id: string): Promise<SchoolClassResponse> {
		const response = await api.patch<SchoolClassResponse>(`${BASE_URL}/classes/${id}/toggle-status`);
		return response.data;
	}
}

export const catalogService = new CatalogService();
export default catalogService;
